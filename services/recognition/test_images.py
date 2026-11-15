import unittest
from io import BytesIO
from pathlib import Path
import numpy as np
from PIL import Image
from images import compress, decode, MAX_SAVED
from paddle_engine import PaddleEngine, center_box, best_match

class ImageTests(unittest.TestCase):
    def test_storage_budget_and_metadata(self):
        source=Image.fromarray(np.random.default_rng(42).integers(0,256,(1800,2200,3),dtype=np.uint8))
        raw=BytesIO();source.save(raw,format="JPEG",quality=95,comment=b"private metadata")
        saved,image=compress(raw.getvalue())
        self.assertLessEqual(len(saved),MAX_SAVED);self.assertLessEqual(max(image.size),1024)
        self.assertLess(len(saved),len(raw.getvalue())/3)
        with Image.open(BytesIO(saved)) as stored: self.assertFalse(stored.getexif());self.assertNotIn("comment",stored.info)
    def test_center_and_multi_reference(self):
        self.assertEqual(center_box([[0,.9,0,0,20,20],[0,.7,30,30,70,70]],100,100),(30,30,70,70))
        query=np.zeros(512);query[0]=1
        wrong=np.zeros(512);wrong[1]=1
        self.assertEqual(best_match(query,[{"product_id":"rice","embedding":wrong},{"product_id":"rice","embedding":query}]),"rice")
        self.assertIsNone(best_match(query,[{"product_id":"rice","embedding":query},{"product_id":"flour","embedding":query}]))
    def test_invalid_files(self):
        with self.assertRaises(Exception): decode(b"not an image")
        with self.assertRaises(ValueError): decode(b"x"*6_000_001)
    def test_actual_paddle_compressed_gallery(self):
        engine=PaddleEngine(".work/paddle-models")
        gallery=[]
        for name in ("rice","bread","eggs"):
            _,image=compress(Path(f"assets/catalog/{name}.jpg").read_bytes())
            gallery.append({"product_id":name,"embedding":engine.feature(image)})
        query=engine.feature(decode(Path("assets/catalog/rice.jpg").read_bytes()))
        self.assertEqual(best_match(query,gallery),"rice")

if __name__=="__main__": unittest.main()
