/**
 * Tests for the primitives the feature screens added.
 *
 * The focus is the behaviour that is easy to break and invisible in a
 * screenshot: which control is announced as selected, whether an adjustable
 * control can actually be adjusted without a drag, and whether the slider
 * separates "moving" from "committed".
 *
 * Note: in @testing-library/react-native v14 `fireEvent` is async, exactly like
 * `render` — await BOTH. An unawaited fireEvent leaves an act() scope open
 * ("You seem to have overlapping act() calls"), and the NEXT render in the file
 * then sees an empty tree. That surfaces as "unable to find an element with
 * accessibility label" on a component which renders perfectly in isolation, so
 * the failure points at the wrong test and the wrong component.
 */
import { fireEvent, render } from '@testing-library/react-native';
import { Chip, Segmented, Slider, Stepper } from '@/components/ui';
import { CATEGORIES, GAP_CATEGORIES } from '@/lib/categories';
import { formatDayLabel, formatTime, isNewDay } from '@/lib/format';

describe('<Segmented />', () => {
  const options = [
    { value: 'timer' as const, label: 'Timer' },
    { value: 'manual' as const, label: 'Manual' },
  ];

  it('marks only the active option as selected', async () => {
    const { getByLabelText } = await render(
      <Segmented label="Entry mode" options={options} value="manual" onChange={() => {}} />,
    );

    expect(getByLabelText('Manual').props.accessibilityState.selected).toBe(true);
    expect(getByLabelText('Timer').props.accessibilityState.selected).toBe(false);
  });

  it('reports the value that was pressed', async () => {
    const onChange = jest.fn();
    const { getByLabelText } = await render(
      <Segmented label="Entry mode" options={options} value="manual" onChange={onChange} />,
    );

    await fireEvent.press(getByLabelText('Timer'));
    expect(onChange).toHaveBeenCalledWith('timer');
  });
});

describe('<Chip />', () => {
  it('exposes its selected state rather than relying on colour alone', async () => {
    const { getByLabelText } = await render(
      <Chip label="Work" selected onPress={() => {}} dotColor="#D97706" />,
    );
    expect(getByLabelText('Work').props.accessibilityState.selected).toBe(true);
  });

  it('fires onPress', async () => {
    const onPress = jest.fn();
    const { getByLabelText } = await render(<Chip label="Sleep" onPress={onPress} />);
    await fireEvent.press(getByLabelText('Sleep'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('<Stepper />', () => {
  it('is a single adjustable control, usable without the buttons', async () => {
    const onChange = jest.fn();
    const { getByLabelText } = await render(
      <Stepper label="Duration" value={90} display="1h 30m" onChange={onChange} step={15} />,
    );

    const control = getByLabelText('Duration');
    expect(control.props.accessibilityRole).toBe('adjustable');

    await fireEvent(control, 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onChange).toHaveBeenLastCalledWith(105);

    await fireEvent(control, 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(onChange).toHaveBeenLastCalledWith(75);
  });

  it('clamps to min and max', async () => {
    const onChange = jest.fn();
    const { getByLabelText } = await render(
      <Stepper
        label="Duration"
        value={15}
        display="15m"
        onChange={onChange}
        step={15}
        min={15}
        max={30}
      />,
    );

    await fireEvent(getByLabelText('Duration'), 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    // Already at min, so the value must not go below it.
    expect(onChange).toHaveBeenLastCalledWith(15);
  });
});

describe('<Slider />', () => {
  it('is adjustable without a drag, and commits immediately when adjusted that way', async () => {
    const onChange = jest.fn();
    const onCommit = jest.fn();
    const { getByLabelText } = await render(
      <Slider
        label="Task progress"
        value={40}
        step={5}
        onChange={onChange}
        onCommit={onCommit}
      />,
    );

    const control = getByLabelText('Task progress');
    expect(control.props.accessibilityRole).toBe('adjustable');

    await fireEvent(control, 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });

    expect(onChange).toHaveBeenLastCalledWith(45);
    // A keyboard/screen-reader adjustment has no "release", so it must persist
    // straight away or the change would be lost.
    expect(onCommit).toHaveBeenLastCalledWith(45);
  });

  it('clamps at the bounds', async () => {
    const onChange = jest.fn();
    const { getByLabelText } = await render(
      <Slider label="Task progress" value={100} step={5} onChange={onChange} />,
    );

    await fireEvent(getByLabelText('Task progress'), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(onChange).toHaveBeenLastCalledWith(100);
  });
});

describe('category options', () => {
  it('offers every category for a tracker', () => {
    expect(CATEGORIES).toHaveLength(8);
    expect(CATEGORIES.map((category) => category.key)).toContain('work');
  });

  it('never offers Work as a destination for a day"s unaccounted gap', () => {
    // Unlogged time is by definition not tracked work; assigning a 13-hour gap
    // to Work would corrupt the figure the dashboard reports.
    expect(GAP_CATEGORIES.map((category) => category.key)).toEqual([
      'sleep',
      'personal',
      'other',
    ]);
  });
});

describe('formatDayLabel / isNewDay', () => {
  // A chat bubble shows only a wall clock, so without a day label a thread
  // spanning midnight reads as 13:56 -> 14:56 -> 12:56: time going backwards.
  const now = new Date(2026, 11, 1, 15, 0, 0);

  const at = (day: number, hour: number) =>
    new Date(2026, 11, day, hour, 0, 0).toISOString();

  it('names today and yesterday rather than printing their dates', () => {
    expect(formatDayLabel(at(1, 9), 'en-GB', now)).toBe('Today');
    expect(formatDayLabel(at(0, 9), 'en-GB', now)).toBe('Yesterday');
  });

  it('falls back to a dated heading further back', () => {
    const label = formatDayLabel(at(-3, 9), 'en-GB', now);
    expect(label).not.toBe('Today');
    expect(label).not.toBe('Yesterday');
    expect(label.length).toBeGreaterThan(0);
  });

  it('returns empty for an unparseable date rather than "Invalid Date"', () => {
    expect(formatDayLabel('not-a-date', 'en-GB', now)).toBe('');
  });

  it('detects the day boundary that the divider is drawn on', () => {
    // Same day, hours apart.
    expect(isNewDay(at(1, 9), at(1, 23))).toBe(false);
    // Minutes apart, but across midnight.
    expect(isNewDay(at(1, 23), at(2, 0))).toBe(true);
  });

  it('is driven by the calendar day, not by elapsed hours', () => {
    // 23:00 -> 01:00 is two hours and IS a new day; 09:00 -> 20:00 is eleven
    // hours and is NOT. An hours-based check would get both wrong.
    expect(isNewDay(at(1, 23), at(2, 1))).toBe(true);
    expect(isNewDay(at(1, 9), at(1, 20))).toBe(false);
  });
});

describe('formatTime', () => {
  it('renders a 24-hour wall clock', () => {
    // Built from local parts so the assertion does not depend on the test
    // machine's time zone.
    const date = new Date();
    date.setHours(16, 5, 0, 0);
    expect(formatTime(date.toISOString())).toBe('16:05');
  });

  it('pads the hour', () => {
    const date = new Date();
    date.setHours(9, 0, 0, 0);
    expect(formatTime(date.toISOString())).toBe('09:00');
  });
});
