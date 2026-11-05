# Preprocessing/inference adapted from PaddleClas release/2.6 predict_rec.py,
# predict_det.py and inference_general.yaml. Copyright PaddlePaddle Authors.
# Licensed under Apache License 2.0: https://www.apache.org/licenses/LICENSE-2.0
"""PP-ShiTuV2 detection + embedding, with exact cosine retrieval over gallery photos."""
from pathlib import Path
from threading import Lock
import cv2
import numpy as np
import paddle.inference as inference

MODEL_VERSION = "ppshituv2-pplcnetv2-base-v1-center-1"

def predictor(directory: Path):
    config = inference.Config(str(directory / "inference.pdmodel"), str(directory / "inference.pdiparams"))
    config.disable_gpu()
    config.set_cpu_math_library_num_threads(4)
    config.disable_glog_info()
    config.switch_ir_optim(True)
    return inference.create_predictor(config)

def normalized(image, size, interpolation):
    pixels = cv2.resize(image, (size, size), interpolation=interpolation).astype("float32") / 255.0
    pixels = (pixels - np.array([.485,.456,.406], dtype="float32")) / np.array([.229,.224,.225], dtype="float32")
    return pixels.transpose(2,0,1)[None].copy()

def center_box(boxes, width, height):
    valid=[]
    for row in boxes:
        if len(row) != 6 or not np.isfinite(row).all() or row[1] < .2: continue
        x1,y1,x2,y2 = row[2:]
        x1,y1,x2,y2 = max(0,int(x1)),max(0,int(y1)),min(width,int(x2)),min(height,int(y2))
        if x2-x1 < 8 or y2-y1 < 8: continue
        contains = x1 <= width/2 <= x2 and y1 <= height/2 <= y2
        distance = ((x1+x2)/2-width/2)**2/width**2 + ((y1+y2)/2-height/2)**2/height**2
        valid.append((not contains, distance, -float(row[1]), (x1,y1,x2,y2)))
    return min(valid)[3] if valid else (0,0,width,height)

class PaddleEngine:
    def __init__(self, model_root):
        root=Path(model_root)
        self.rec= predictor(root / "general_PPLCNetV2_base_pretrained_v1.0_infer")
        self.det= predictor(root / "picodet_PPLCNet_x2_5_mainbody_lite_v1.0_infer")
        self.lock=Lock()

    def feature(self, image):
        rgb=np.asarray(image.convert("RGB"))
        height,width=rgb.shape[:2]
        with self.lock:
            inputs={"image":normalized(rgb,640,cv2.INTER_CUBIC),"im_shape":np.array([[640,640]],dtype="float32"),"scale_factor":np.array([[640/height,640/width]],dtype="float32")}
            for name in self.det.get_input_names(): self.det.get_input_handle(name).copy_from_cpu(inputs[name])
            self.det.run()
            boxes=self.det.get_output_handle(self.det.get_output_names()[0]).copy_to_cpu().reshape(-1,6)
            x1,y1,x2,y2=center_box(boxes,width,height)
            tensor=normalized(rgb[y1:y2,x1:x2],224,cv2.INTER_LINEAR)
            self.rec.get_input_handle(self.rec.get_input_names()[0]).copy_from_cpu(tensor)
            self.rec.run()
            feature=self.rec.get_output_handle(self.rec.get_output_names()[0]).copy_to_cpu().reshape(-1)
        norm=np.linalg.norm(feature)
        if len(feature)!=512 or not np.isfinite(feature).all() or norm==0: raise ValueError("Invalid image features")
        return (feature/norm).tolist()

def best_match(query, references, threshold=.65, margin=.04):
    """Every reference competes; consolidate scores by product, never by photo count."""
    scores={}
    for reference in references:
        vector=np.asarray(reference["embedding"],dtype="float32")
        if vector.shape!=(512,) or not np.isfinite(vector).all(): continue
        score=float(np.dot(query,vector))
        product=reference["product_id"]
        scores[product]=max(scores.get(product,-1),score)
    ranked=sorted(scores.items(),key=lambda item:item[1],reverse=True)
    if not ranked or ranked[0][1]<threshold: return None
    if len(ranked)>1 and ranked[0][1]-ranked[1][1]<margin: return None
    return ranked[0][0]
