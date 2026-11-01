import { fireEvent, render, screen } from '@testing-library/react-native';
import { HomeScreen } from '../src/screens/home';

describe('marketplace design preview', () => {
  it('combines name search and category filtering, and recovers from no results', async () => {
    await render(<HomeScreen />);
    await fireEvent.changeText(
      screen.getByLabelText('Search sample products'),
      '  COFFEE  ',
    );
    expect(
      screen.getByRole('button', { name: 'View Ground coffee sample' }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'View White rice sample' }),
    ).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Bakery' }));
    expect(screen.getByText('No matching samples')).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', { name: 'Clear filters' }),
    );
    expect(
      screen.getAllByRole('button', { name: /^View .* sample$/ }),
    ).toHaveLength(4);
    expect(screen.getByLabelText('Search sample products').props.value).toBe(
      '',
    );
  });
  it('shows honest product details and closes them when the category changes', async () => {
    await render(<HomeScreen />);
    await fireEvent.press(
      screen.getByRole('button', { name: 'View White rice sample' }),
    );
    expect(
      screen.getByText(/Store, price and availability are not connected/),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Bakery' }));
    expect(
      screen.queryByText(/Store, price and availability are not connected/),
    ).toBeNull();
    expect(
      screen.getAllByRole('button', { name: /^View .* sample$/ }),
    ).toHaveLength(1);
    expect(
      screen.queryByRole('button', { name: /buy|checkout|reserve/i }),
    ).toBeNull();
  });
});
