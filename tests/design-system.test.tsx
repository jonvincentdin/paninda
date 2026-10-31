import { render, screen, fireEvent } from '@testing-library/react-native';
import {
  Button,
  QuantityControl,
} from '../src/components/design-system/controls';
import {
  formatPrice,
  InventoryIndicator,
  ReceiptLine,
} from '../src/components/design-system/commerce';
import { DesignSystemPreview } from '../src/screens/design-system-preview';

describe('M2 component behavior', () => {
  it('blocks disabled and busy actions', async () => {
    const action = jest.fn();
    await render(
      <>
        <Button disabled onPress={action}>
          Disabled
        </Button>
        <Button busy onPress={action}>
          Busy
        </Button>
      </>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Disabled' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Working…' }));
    expect(action).not.toHaveBeenCalled();
  });
  it('honors quantity bounds and rejects invalid display values', async () => {
    const change = jest.fn();
    const view = await render(
      <QuantityControl value={1} min={1} max={2} onChange={change} />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Decrease quantity' }),
    );
    expect(change).not.toHaveBeenCalled();
    await fireEvent.press(
      screen.getByRole('button', { name: 'Increase quantity' }),
    );
    expect(change).toHaveBeenCalledWith(2);
    change.mockClear();
    await view.rerender(
      <QuantityControl value={NaN} min={1} max={2} onChange={change} />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Increase quantity' }),
    );
    expect(change).not.toHaveBeenCalled();
  });
  it('does not turn invalid prices into believable totals', async () => {
    expect(formatPrice(-1)).toBe('Price unavailable');
    expect(formatPrice(Infinity)).toBe('Price unavailable');
    await render(
      <ReceiptLine name="Sample rice" quantity={2} unitPriceCents={5600} />,
    );
    expect(screen.getByText('₱112.00')).toBeTruthy();
  });
  it('distinguishes unavailable and unverified inventory', async () => {
    await render(
      <>
        <InventoryIndicator available={null} />
        <InventoryIndicator available={0} />
      </>,
    );
    expect(screen.getByText('Availability unavailable')).toBeTruthy();
    expect(screen.getByText('Out of stock · not verified')).toBeTruthy();
  });
  it('validates a sample input and keeps it when reset is cancelled', async () => {
    await render(<DesignSystemPreview />);
    await fireEvent.press(
      screen.getByRole('button', { name: 'Check sample name' }),
    );
    expect(screen.getByRole('alert')).toHaveTextContent(/Enter a name/);
    await fireEvent.changeText(
      screen.getByLabelText('Sample store name'),
      'Local sample',
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Reset preview' }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByLabelText('Sample store name')).toHaveProp(
      'value',
      'Local sample',
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Reset preview' }),
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Reset sample values' }),
    );
    expect(screen.getByLabelText('Sample store name')).toHaveProp('value', '');
  });
  it('recovers from empty results and the simulated loading error', async () => {
    await render(<DesignSystemPreview />);
    await fireEvent.press(
      screen.getByRole('radio', { name: 'Product displays' }),
    );
    await fireEvent.changeText(
      screen.getByLabelText('Search sample products'),
      'unmatched',
    );
    expect(screen.getByText('No sample products match')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.queryByText('No sample products match')).toBeNull();
    await fireEvent.press(screen.getByRole('radio', { name: 'Error' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Products could not load',
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
