import assert from "node:assert/strict";
import {test} from "node:test";

import {mapBackendOffering, mapBackendShop} from "../src/hooks/usePanindaBackend.js";

test("backend shops distinguish public discovery from seller membership", () => {
  const row = {
    id: "10000000-0000-4000-8000-000000000001",
    name: "Santos Store",
    description: "Neighborhood essentials",
    area: "Quezon City",
    business_hours: "Daily",
    is_published: true,
    archived_at: null,
  };
  const publicShop = mapBackendShop(row);
  const sellerShop = mapBackendShop(row, "manager");

  assert.equal(publicShop.sellerId, undefined);
  assert.equal(sellerShop.sellerId, "seller-1");
  assert.equal(sellerShop.role, "Manager");
  assert.equal(sellerShop.lifecycle, "published");
});

test("backend offerings keep shop-scoped IDs and private seller stock", () => {
  const base = {
    shop_id: "10000000-0000-4000-8000-000000000001",
    product_id: "20000000-0000-4000-8000-000000000001",
    price_centavos: 5800,
    availability: "available",
    revision: 3,
    products: {id: "20000000-0000-4000-8000-000000000001", name: "Jasmine Rice", category: "pantry", unit: "1 kg"},
    shops: {name: "Santos Store"},
  };
  const publicOffering = mapBackendOffering(base);
  const sellerOffering = mapBackendOffering({...base, inventory_balances: {quantity: 17}});

  assert.equal(publicOffering.id, `${base.shop_id}:${base.product_id}`);
  assert.equal(publicOffering.price, 58);
  assert.equal(publicOffering.stock, 1);
  assert.equal(sellerOffering.stock, 17);
  assert.equal(sellerOffering.productId, base.product_id);
});
