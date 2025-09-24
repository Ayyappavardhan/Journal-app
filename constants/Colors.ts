/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = '#000000';
const tintColorDark = '#FFFFFF';

export const Colors = {
  light: {
    text: '#000000',
    background: '#FFFFFF',
    cardBackground: '#FFFFFF',
    tint: tintColorLight,
    icon: '#000000',
    tabIconDefault: '#666666',
    tabIconSelected: tintColorLight,
    accent: '#333333',
    border: '#E0E0E0',
    placeholder: '#999999',
    subtle: '#F8F8F8',
    muted: '#666666',
  },
  dark: {
    text: '#FFFFFF',
    background: '#000000',
    cardBackground: '#1A1A1A',
    tint: tintColorDark,
    icon: '#FFFFFF',
    tabIconDefault: '#999999',
    tabIconSelected: tintColorDark,
    accent: '#CCCCCC',
    border: '#333333',
    placeholder: '#666666',
    subtle: '#0A0A0A',
    muted: '#999999',
  },
};
