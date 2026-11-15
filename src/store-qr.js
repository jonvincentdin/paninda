export function storeLink(site, id) {
  let url;
  try {url = new URL(site.trim());}
  catch {throw new Error("Enter a full site address starting with https:// or http://.");}
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || site.includes("#")) throw new Error("Enter a full http or https site address without a # route.");
  return `${url.href}#/stores/${encodeURIComponent(id)}`;
}
