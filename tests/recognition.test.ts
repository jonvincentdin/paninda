import { searchTitle } from '../src/lib/recognition/search-title';
import {
  recognitionUrl,
  recognizeProduct,
} from '../src/lib/recognition/client';
afterEach(() => {
  delete process.env.EXPO_PUBLIC_PRODUCT_RECOGNITION_URL;
  jest.restoreAllMocks();
});
test('recognition returns only a search title and ignores every product form field', () => {
  expect(
    searchTitle({
      title: '  Jasmine\nrice ',
      description: 'ignored',
      category: 'pantry',
      unit: '1 kg',
      price_centavos: 1,
      quantity: 99,
      is_published: true,
    }),
  ).toBe('Jasmine rice');
  for (const input of [
    null,
    [],
    'rice',
    { name: 'Rice' },
    { title: null },
    { title: 'x'.repeat(161) },
    { title: '' },
  ])
    expect(searchTitle(input)).toBeNull();
});
test('recognition URL rejects credentials and remote HTTP', () => {
  for (const url of [
    'http://example.com/recognize',
    'https://user:secret@example.com',
    'https://example.com/?token=secret',
    'invalid',
  ]) {
    process.env.EXPO_PUBLIC_PRODUCT_RECOGNITION_URL = url;
    expect(recognitionUrl()).toBeNull();
  }
  process.env.EXPO_PUBLIC_PRODUCT_RECOGNITION_URL =
    'http://127.0.0.1:9411/recognize';
  expect(recognitionUrl()).toBe('http://127.0.0.1:9411/recognize');
});
test('client returns a title only and handles no gallery match', async () => {
  process.env.EXPO_PUBLIC_PRODUCT_RECOGNITION_URL =
    'https://vision.example/recognize';
  const mock = jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: true,
    text: async () =>
      JSON.stringify({ title: 'Rice', name: 'ignored', price_centavos: 1 }),
  } as Response);
  const signal = new AbortController().signal;
  expect(
    await recognizeProduct({ uri: 'fixture', base64: 'fixture' }, signal),
  ).toBe('Rice');
  expect(mock.mock.calls[0]?.[1]?.signal).toBe(signal);
  mock.mockResolvedValue({
    ok: true,
    text: async () => '{"title":null}',
  } as Response);
  await expect(
    recognizeProduct({ uri: 'fixture', base64: 'fixture' }, signal),
  ).rejects.toThrow('No matching reference product');
});
