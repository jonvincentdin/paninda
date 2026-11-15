import { useRef, useState } from "react";
import { App, Button, Form, Image, Input, Space, Switch, Tag } from "antd";
import { DeleteOutlined, PlusOutlined, StarOutlined } from "@ant-design/icons";

const readPhoto = file => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onerror = () => reject(new Error("The photo could not be read."));
  reader.onload = () => {
    const image = new window.Image();
    image.onerror = () => reject(new Error(`${file.name} cannot be opened as an image.`));
    image.onload = () => resolve({id: crypto.randomUUID(), name: file.name, url: reader.result});
    image.src = reader.result;
  };
  reader.readAsDataURL(file);
});

export default function StoreEditor({store, onSave, onCancel}) {
  const {message} = App.useApp();
  const [photos, setPhotos] = useState(store?.photos || []);
  const [reading, setReading] = useState(false);
  const input = useRef(null);
  const addPhotos = async event => {
    const files = [...event.target.files];
    event.target.value = "";
    if (!files.length) return;
    if (files.length + photos.length > 8) {message.error("Choose up to 8 store photos in total."); return;}
    if (files.some(f => !["image/png", "image/jpeg", "image/webp"].includes(f.type) || f.size > 5 * 1024 * 1024)) {message.error("Choose PNG, JPG or WebP photos up to 5 MB each."); return;}
    setReading(true);
    try {const images = await Promise.all(files.map(readPhoto)); setPhotos(prev => [...prev, ...images]);}
    catch (error) {message.error(error.message);}
    finally {setReading(false);}
  };
  return <div className="pn-settings-grid pn-store-editor">
    {store && <div><h2>A familiar face for your store</h2><p>Update the details and photos customers see when they visit your store.</p></div>}
    <Form name="pn-store-editor" layout="vertical" initialValues={store || {open: true}} onFinish={values => onSave({...values, name: values.name.trim(), description: values.description.trim(), area: values.area.trim(), hours: values.hours.trim(), photos})}>
      <Form.Item name="name" label="Store name" rules={[{required: true, whitespace: true, message: "Enter your store name."}]}><Input maxLength={80}/></Form.Item>
      <Form.Item name="description" label="Description" rules={[{required: true, whitespace: true, message: "Describe your store."}]}><Input.TextArea rows={3} maxLength={500} showCount/></Form.Item>
      <Form.Item name="area" label="Neighborhood" rules={[{required: true, whitespace: true, message: "Enter your neighborhood."}]}><Input placeholder="e.g. Barangay Kapitolyo" maxLength={100}/></Form.Item>
      <Form.Item name="hours" label="Business hours" rules={[{required: true, whitespace: true, message: "Enter your business hours."}]}><Input placeholder="e.g. 7:00 AM – 9:00 PM" maxLength={80}/></Form.Item>
      <Form.Item name="open" label="Store open" valuePropName="checked"><Switch/></Form.Item>
      <div className="pn-store-photo-heading"><h3>Store photos</h3><span>{photos.length}/8</span></div>
      <p className="pn-fine">PNG, JPG or WebP · Up to 5 MB each. The first photo is your store cover.</p>
      {!!photos.length && <div className="pn-store-photo-editor"><Image.PreviewGroup>{photos.map((photo, index) => <div key={photo.id} className="pn-store-photo-tile"><Image src={photo.url} alt={`${store?.name || "Store"} photo ${index + 1}`} width="100%" height={132} style={{objectFit: "cover"}}/><div>{index === 0 ? <Tag>Cover photo</Tag> : <Button type="text" size="small" icon={<StarOutlined/>} disabled={reading} onClick={() => setPhotos(prev => [photo, ...prev.filter(p => p.id !== photo.id)])} aria-label={`Use photo ${index + 1} as cover`}>Set cover</Button>}<Button danger type="text" icon={<DeleteOutlined/>} disabled={reading} aria-label={`Remove store photo ${index + 1}`} onClick={() => setPhotos(prev => prev.filter(p => p.id !== photo.id))}/></div></div>)}</Image.PreviewGroup></div>}
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" multiple style={{display: "none"}} aria-label="Upload store photos" onChange={addPhotos}/>
      <Button icon={<PlusOutlined/>} loading={reading} disabled={photos.length >= 8} onClick={() => input.current.click()}>Add photos</Button>
      <div className="pn-store-editor-actions"><Space wrap><Button type="primary" htmlType="submit" disabled={reading}>{store ? "Save store details" : "Create draft shop"}</Button><Button disabled={reading} onClick={onCancel}>Cancel</Button></Space></div>
    </Form>
  </div>;
}
