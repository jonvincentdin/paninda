import { useEffect, useRef, useState } from "react";
import { App, Button, Image, Upload } from "antd";
import { UploadOutlined } from "@ant-design/icons";
export default function LocalImageUpload({value, onChange, label = "Attach receipt image", disabled = false, showPreview = true, onReadingChange}) {
  const {message} = App.useApp();
  const [reading, setReading] = useState(false);
  const generation = useRef(0);
  useEffect(() => {onReadingChange?.(reading);}, [reading, onReadingChange]);
  return <div className="pn-local-image">
    <Upload accept="image/png,image/jpeg,image/webp" showUploadList={false} disabled={disabled || reading} beforeUpload={file => {
      if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
        message.error("Choose a PNG, JPG, or WebP image under 5 MB."); return Upload.LIST_IGNORE;
      }
      const current = ++generation.current;
      setReading(true);
      const reader = new FileReader();
      reader.onload = () => {
        const img = new window.Image();
        img.onload = () => {if (current === generation.current) {onChange({name: file.name, url: reader.result}); setReading(false);}};
        img.onerror = () => {setReading(false); message.error("This image cannot be opened. Choose another file.");};
        img.src = reader.result;
      };
      reader.onerror = () => {setReading(false); message.error("The image could not be read. Try another file.");};
      reader.readAsDataURL(file);
      return false;
    }}><Button icon={<UploadOutlined />} loading={reading} disabled={disabled}>{value ? "Replace image" : label}</Button></Upload>
    {value && showPreview && <div className="pn-upload-preview"><Image src={value.url} alt={label} width={104} height={104} style={{objectFit: "contain"}}/><span>{value.name}<Button type="link" danger disabled={disabled || reading} onClick={() => {generation.current++; onChange(null);}}>Remove image</Button></span></div>}
    <p className="pn-fine">PNG, JPG or WebP · Up to 5 MB</p>
  </div>;
}
