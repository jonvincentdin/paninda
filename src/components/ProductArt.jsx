import {catalogSheet, productTiles} from "../product-images.js";
import {ShoppingOutlined} from '@ant-design/icons';

export default function ProductArt({product,small=false}){
 const index=productTiles[product.imageId || product.id];
 if(index===undefined)return <div className={`pn-product-art pn-new-product ${small?'small':''}`} role="img" aria-label="Product image unavailable"><ShoppingOutlined/><span>No image yet</span></div>;
 return <div className={`pn-product-art ${small?'small':''}`} role="img" aria-label={`${product.name}, product packaging`} style={{backgroundImage:`url(${catalogSheet})`,backgroundSize:'400% 200%',backgroundPosition:`${index%4*100/3}% ${index<4?0:100}%`}}/>;
}
