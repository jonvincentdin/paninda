import { backendConfig } from "./config.js";

export async function searchProductByPhoto({
  image,
  accessToken,
  shopId,
  endpoint = backendConfig.recognitionUrl,
  fetchImpl = fetch,
}) {
  if (!endpoint) throw new Error("Product photo search is not configured.");
  if (!(image instanceof Blob) || image.size === 0)
    throw new Error("Choose a non-empty product photo.");

  const body = new FormData();
  body.append("image", image, "product-scan.jpg");
  if (shopId) body.append("shop_id", shopId);

  const response = await fetchImpl(endpoint, {
    method: "POST",
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    body,
  });
  if (!response.ok) {
    throw new Error(
      response.status === 429
        ? "Product photo search is busy. Try again shortly."
        : "Product photo search failed. Type a product name or try another photo.",
    );
  }

  const payload = await response.json();
  if (
    !payload ||
    typeof payload !== "object" ||
    Object.keys(payload).some((key) => key !== "title") ||
    !(payload.title === null || typeof payload.title === "string")
  ) {
    throw new Error("Product photo search returned an invalid response.");
  }
  return { title: payload.title };
}
