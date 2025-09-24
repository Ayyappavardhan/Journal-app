import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

function isSupportedPlatform(): boolean {
  return Platform.OS === 'ios' || Platform.OS === 'android';
}

export async function hapticSelection(): Promise<void> {
  if (!isSupportedPlatform()) return;
  try {
    await Haptics.selectionAsync();
  } catch {}
}

export async function hapticImpactLight(): Promise<void> {
  if (!isSupportedPlatform()) return;
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {}
}

export async function hapticSuccess(): Promise<void> {
  if (!isSupportedPlatform()) return;
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {}
}

export async function hapticWarning(): Promise<void> {
  if (!isSupportedPlatform()) return;
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch {}
}

export async function hapticError(): Promise<void> {
  if (!isSupportedPlatform()) return;
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch {}
}


