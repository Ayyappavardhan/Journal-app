import { JournalStorage } from '@/services/JournalStorage';
import { JournalEntry } from '@/types/journal';

export const createSampleData = async () => {
  const sampleEntries: JournalEntry[] = [
    {
      id: 'sample-1',
      title: 'A Great Day at Work',
      content: 'Today was an amazing day! I finally completed the project I have been working on for weeks. The feeling of accomplishment is incredible. My team was so supportive throughout the process, and seeing everything come together was truly rewarding.',
      date: new Date().toISOString(),
      mood: 'happy',
      tags: ['work', 'achievement', 'team'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'sample-2',
      title: 'Morning Reflections',
      content: 'Woke up feeling a bit anxious about the upcoming presentation. I know I have prepared well, but there is always that nervous energy before something important. Going to practice one more time and then try to relax.',
      date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
      mood: 'anxious',
      tags: ['work', 'presentation', 'anxiety'],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'sample-3',
      title: 'Weekend Adventures',
      content: 'Spent the weekend hiking with friends. The weather was perfect and the views were breathtaking. These moments remind me how important it is to disconnect from technology and connect with nature and the people I care about.',
      date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
      mood: 'excited',
      tags: ['friends', 'hiking', 'nature', 'weekend'],
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      updatedAt: new Date(Date.now() - 172800000).toISOString(),
    }
  ];

  for (const entry of sampleEntries) {
    await JournalStorage.saveEntry(entry);
  }
  
  console.log('Sample data created successfully!');
};

// Helper function to check if sample data exists
export const checkSampleData = async (): Promise<boolean> => {
  const entries = await JournalStorage.getAllEntries();
  return entries.some(entry => entry.id.startsWith('sample-'));
};
