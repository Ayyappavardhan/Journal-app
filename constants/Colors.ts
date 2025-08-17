/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = '#8B5A3C';
const tintColorDark = '#E6B887';

export const Colors = {
  light: {
    text: '#2C1810',
    background: '#FDFAF7',
    cardBackground: '#FFFFFF',
    tint: tintColorLight,
    icon: '#8B7355',
    tabIconDefault: '#8B7355',
    tabIconSelected: tintColorLight,
    accent: '#D4A574',
    border: '#E8DDD4',
    placeholder: '#A0A0A0',
    subtle: '#F8F4F0',
    muted: '#8B8B8B',
  },
  dark: {
    text: '#F5F1E8',
    background: '#1A1611',
    cardBackground: '#2C2419',
    tint: tintColorDark,
    icon: '#A0956B',
    tabIconDefault: '#A0956B',
    tabIconSelected: tintColorDark,
    accent: '#8B5A3C',
    border: '#3D3326',
    placeholder: '#6B6B6B',
    subtle: '#252017',
    muted: '#6B6B6B',
  },
};
