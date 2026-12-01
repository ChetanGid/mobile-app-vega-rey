/**
 * Current software-keyboard height in dp, or 0 when it is closed.
 *
 * WHY THIS EXISTS, instead of KeyboardAvoidingView
 * ------------------------------------------------
 * KeyboardAvoidingView with behavior="padding" is what Expo's keyboard guide
 * recommends, and it is what this app used first. On a real Android device it
 * did not move the chat composer at all — the keyboard still covered it.
 *
 * The cause is Android edge-to-edge: the window no longer resizes for the
 * keyboard, so KeyboardAvoidingView's own measurement of "how much room is
 * left" does not change, and it pads by nothing. Rather than fight a component
 * that measures the wrong thing, this reads the keyboard's reported height
 * directly and lets the caller apply it. The arithmetic becomes ours.
 *
 * react-native-keyboard-controller handles this properly, but it "is not
 * included in Expo Go" — adopting it would force a development build on
 * everyone for one screen.
 *
 * Event choice: Android never emits the `will` pair, so it must use `did`.
 * iOS emits both, and `will` fires a frame earlier and carries the animation,
 * so the layout travels with the keyboard rather than snapping after it.
 */
import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

export function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const show = Keyboard.addListener(showEvent, (event) => {
      setHeight(event.endCoordinates.height);
    });
    const hide = Keyboard.addListener(hideEvent, () => setHeight(0));

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return height;
}
