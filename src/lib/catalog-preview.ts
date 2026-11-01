export const categories = [
  'All products',
  'Pantry',
  'Bakery',
  'Fresh food',
] as const;

// Design fixtures only: no shop identifiers, stock, prices or transaction actions.
export const sampleProducts = [
  {
    id: 'rice',
    name: 'White rice',
    category: 'Pantry',
    image: require('../../assets/catalog/rice.jpg'),
    description:
      'A pantry staple, shown here as an example of a neighborhood product listing.',
  },
  {
    id: 'bread',
    name: 'Pandesal',
    category: 'Bakery',
    image: require('../../assets/catalog/bread.jpg'),
    description:
      'A familiar bread-counter find, shown as a sample listing for the browsing preview.',
  },
  {
    id: 'coffee',
    name: 'Ground coffee',
    category: 'Pantry',
    image: require('../../assets/catalog/coffee.jpg'),
    description:
      'An unbranded coffee example for exploring the catalog layout and product details.',
  },
  {
    id: 'eggs',
    name: 'Brown eggs',
    category: 'Fresh food',
    image: require('../../assets/catalog/eggs.jpg'),
    description:
      'An everyday fresh-food example. This image does not represent a live store offering.',
  },
] as const;

export function filterSampleProducts(query: string, category: string) {
  const term = query.trim().toLocaleLowerCase('en');
  return sampleProducts.filter(
    (product) =>
      (category === 'All products' || product.category === category) &&
      product.name.toLocaleLowerCase('en').includes(term),
  );
}
