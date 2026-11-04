import { useCallback } from 'react';
import { Text } from 'react-native';
import { act, render, screen } from '@testing-library/react-native';
import { parseCode, validId } from '../src/lib/discovery/codes';
import { literalSearch } from '../src/lib/discovery/data';
import { useResource } from '../src/lib/discovery/resource';

const id = '10000000-0000-4000-8000-000000000001';
test('code entry accepts only valid Paninda destinations and checksum-valid GTIN', () => {
  expect(parseCode(`paninda://shop?id=${id}`)).toEqual({ kind: 'shop', id });
  expect(
    parseCode(`https://paninda.test/product?id=${id}`, 'https://paninda.test'),
  ).toEqual({ kind: 'product', id });
  expect(parseCode('4800000000002')).toEqual({
    kind: 'barcode',
    barcode: '04800000000002',
  });
  expect(parseCode('04800000000002')).toEqual(parseCode('4800000000002'));
  for (const code of [
    '4800000000003',
    `https://evil.test/shop?id=${id}`,
    `paninda://shop?id=${id}&id=${id}`,
    `paninda://shop?id=${id}#hidden`,
    `paninda://shop/other?id=${id}`,
    `javascript:alert(1)`,
    '0001',
    `paninda://shop?id=bad`,
  ])
    expect(parseCode(code, 'https://paninda.test')).toBeNull();
  expect(validId([id])).toBe(false);
});
test('search treats percent and underscore as literals and bounds input', () => {
  expect(literalSearch('  50%_off  ')).toBe('50\\%\\_off');
  expect(literalSearch('a'.repeat(200))).toHaveLength(120);
});
test('resource hides prior identity data and ignores stale responses', async () => {
  const pending = new Map<string, (value: string) => void>();
  function Result({ identity }: { identity: string }) {
    const load = useCallback(
      () => new Promise<string>((resolve) => pending.set(identity, resolve)),
      [identity],
    );
    const resource = useResource(identity, load);
    return <Text>{resource.loading ? 'loading' : resource.data}</Text>;
  }
  const view = await render(<Result identity="first" />);
  await act(async () => pending.get('first')?.('first private result'));
  expect(screen.getByText('first private result')).toBeTruthy();
  await view.rerender(<Result identity="second" />);
  expect(screen.queryByText('first private result')).toBeNull();
  await act(async () => pending.get('second')?.('second result'));
  expect(screen.getByText('second result')).toBeTruthy();
  await view.rerender(<Result identity="third" />);
  await view.rerender(<Result identity="fourth" />);
  await act(async () => pending.get('third')?.('late private result'));
  expect(screen.queryByText('late private result')).toBeNull();
});
