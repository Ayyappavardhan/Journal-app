import { MoodOption } from '@/types/journal';

export const MOOD_OPTIONS: MoodOption[] = [
  {
    value: 'happy',
    label: 'Happy',
    emoji: '😊',
    color: '#FFD93D'
  },
  {
    value: 'excited',
    label: 'Excited',
    emoji: '🤩',
    color: '#FF6B6B'
  },
  {
    value: 'neutral',
    label: 'Neutral',
    emoji: '😐',
    color: '#95A5A6'
  },
  {
    value: 'sad',
    label: 'Sad',
    emoji: '😢',
    color: '#74B9FF'
  },
  {
    value: 'anxious',
    label: 'Anxious',
    emoji: '😰',
    color: '#A29BFE'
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
