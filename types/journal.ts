export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  date: string;
  mood: 'happy' | 'sad' | 'neutral' | 'excited' | 'anxious';
  tags: string[];
  createdAt: string;
  updatedAt: string;
  audioRecording?: AudioRecording;
  images?: ImageAttachment[];
}

export interface ImageAttachment {
  id: string;
  uri: string;
  width: number;
  height: number;
  fileSize?: number;
  mimeType?: string;
  createdAt: string;
}

export interface AudioRecording {
  uri: string;
  duration: number;
  createdAt: string;
}

export interface MoodOption {
  value: 'happy' | 'sad' | 'neutral' | 'excited' | 'anxious';
  label: string;
  emoji: string;
  color: string;
}
