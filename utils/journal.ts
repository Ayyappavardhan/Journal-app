import { MoodOption } from '@/types/journal';

export const MOOD_OPTIONS: MoodOption[] = [
  {
    value: 'happy',
    label: 'Happy',
    emoji: '😊',
    color: '#FFFFFF'
  },
  {
    value: 'excited',
    label: 'Excited',
    emoji: '🤩',
    color: '#E0E0E0'
  },
  {
    value: 'neutral',
    label: 'Neutral',
    emoji: '😐',
    color: '#999999'
  },
  {
    value: 'sad',
    label: 'Sad',
    emoji: '😢',
    color: '#666666'
  },
  {
    value: 'anxious',
    label: 'Anxious',
    emoji: '😰',
    color: '#333333'
  }
];

export const getMoodOption = (mood: string) => {
  return MOOD_OPTIONS.find(option => option.value === mood) || MOOD_OPTIONS[2];
};

export const formatDate = (date: string | Date) => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatTime = (date: string | Date) => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
};
