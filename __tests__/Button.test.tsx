/**
 * Example component test, to confirm jest-expo renders RN components.
 * Note: in @testing-library/react-native v14 `render` is async — always await it.
 */
import { render, userEvent } from '@testing-library/react-native';
import { Button } from '@/components/ui';

describe('<Button />', () => {
  it('renders its label', async () => {
    const { getByText } = await render(<Button label="Save" onPress={() => {}} />);
    expect(getByText('Save')).toBeTruthy();
  });

  it('does not fire onPress while disabled', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(<Button label="Save" onPress={onPress} disabled />);
    await userEvent.press(getByText('Save'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('fires onPress when enabled', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(<Button label="Save" onPress={onPress} />);
    await userEvent.press(getByText('Save'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
