/** Barrel for generic UI primitives. */
export { Button } from './Button';
export { Input } from './Input';
export { Card } from './Card';
export { Badge } from './Badge';
export type { BadgeTone } from './Badge';
export { SectionHeader } from './SectionHeader';
export { Screen, ScreenCenter } from './Screen';
export { StackScreen } from './StackScreen';
export { Segmented } from './Segmented';
export type { SegmentedOption } from './Segmented';
export { Stepper } from './Stepper';
export { Slider } from './Slider';
export { Chip } from './Chip';
export { DisclosureRow } from './DisclosureRow';

// ProgressRing is intentionally NOT re-exported: it pulls in react-native-svg,
// and this barrel is imported by the auth screens. Import it directly from
// '@/components/ui/ProgressRing' where it is actually used.
