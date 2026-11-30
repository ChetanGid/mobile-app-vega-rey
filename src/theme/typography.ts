/** Font size / weight / line-height tokens. Mirrors @theme in global.css. */
import type { TextStyle } from 'react-native';

export const typography = {
  display: { fontSize: 34, fontWeight: '700', lineHeight: 40 },
  title: { fontSize: 22, fontWeight: '700', lineHeight: 28 },
  heading: { fontSize: 17, fontWeight: '600', lineHeight: 23 },
  body: { fontSize: 15, fontWeight: '400', lineHeight: 22 },
  button: { fontSize: 15, fontWeight: '600', lineHeight: 20 },
  caption: { fontSize: 13, fontWeight: '400', lineHeight: 18 },
  micro: { fontSize: 11, fontWeight: '600', lineHeight: 14 },
} satisfies Record<string, TextStyle>;

export type TypographyToken = keyof typeof typography;
