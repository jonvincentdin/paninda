import catalogSheet from "../../tester/src/2 - paninda/assets/catalog-sheet.png";
export {catalogSheet};
export const productTiles = {p1: 0, p2: 1, p3: 2, p4: 3, p5: 4, p6: 5, p7: 6, p8: 7};

export function loadProductImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("This photo cannot be opened. Choose another image."));
    image.src = url;
  });
}
function pixels(image, tile) {
  const canvas = document.createElement("canvas"); canvas.width = 32; canvas.height = 32;
  const ctx = canvas.getContext("2d", {willReadFrequently: true});
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 32, 32);
  if (tile === undefined) ctx.drawImage(image, 0, 0, 32, 32);
  else {const w = image.width / 4, h = image.height / 2; ctx.drawImage(image, tile % 4 * w, Math.floor(tile / 4) * h, w, h, 0, 0, 32, 32);}
  return ctx.getImageData(0, 0, 32, 32).data;
}
export async function matchProductPhoto(url, products) {
  const [photo, catalog] = await Promise.all([loadProductImage(url), loadProductImage(catalogSheet)]);
  const source = pixels(photo);
  const sums = [0, 0, 0], squares = [0, 0, 0];
  for (let i = 0; i < source.length; i += 4) for (let channel = 0; channel < 3; channel++) {
    const value = source[i + channel] / 255; sums[channel] += value; squares[channel] += value * value;
  }
  const variance = sums.reduce((total, sum, channel) => total + squares[channel] / 1024 - (sum / 1024) ** 2, 0) / 3;
  if (variance < 0.001) return [];
  const ranked = products.filter(p => p.listed && productTiles[p.imageId || p.id] !== undefined).map(product => {
    const target = pixels(catalog, productTiles[product.imageId || product.id]);
    let distance = 0;
    for (let i = 0; i < source.length; i += 4) for (let channel = 0; channel < 3; channel++) distance += Math.abs(source[i + channel] - target[i + channel]);
    return {product, distance: distance / (32 * 32 * 3 * 255)};
  }).sort((a, b) => a.distance - b.distance);
  // Conservative visual similarity, never a product identity or confidence claim.
  return ranked.filter(item => item.distance < 0.13 && item.distance <= ranked[0].distance + 0.025).slice(0, 3).map(item => item.product);
}
