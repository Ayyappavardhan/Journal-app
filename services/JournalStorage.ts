import { JournalEntry } from '@/types/journal';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'journal_entries';

export class JournalStorage {
  static async getAllEntries(): Promise<JournalEntry[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting entries:', error);
      return [];
    }
  }

  static async clearAllEntries(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      console.log('All entries cleared');
    } catch (error) {
      console.error('Error clearing entries:', error);
      throw error;
    }
  }

  static async saveEntry(entry: JournalEntry): Promise<void> {
    try {
      const entries = await this.getAllEntries();
      const existingIndex = entries.findIndex(e => e.id === entry.id);
      
      if (existingIndex >= 0) {
        entries[existingIndex] = { ...entry, updatedAt: new Date().toISOString() };
      } else {
        entries.push({ ...entry, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      }
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      console.log('Entry saved successfully:', entry.id);
    } catch (error) {
      console.error('Error saving entry:', error);
      throw error; // Re-throw the error so it can be handled by the caller
    }
  }

  static async deleteEntry(id: string): Promise<void> {
    try {
      const entries = await this.getAllEntries();
      const filteredEntries = entries.filter(entry => entry.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filteredEntries));
    } catch (error) {
      console.error('Error deleting entry:', error);
    }
  }

  static async getEntry(id: string): Promise<JournalEntry | null> {
    try {
      const entries = await this.getAllEntries();
      return entries.find(entry => entry.id === id) || null;
    } catch (error) {
      console.error('Error getting entry:', error);
      return null;
    }
  }

  static async deleteSampleEntries(): Promise<void> {
    try {
      const entries = await this.getAllEntries();
      const filteredEntries = entries.filter(entry => !entry.id.startsWith('sample-'));
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filteredEntries));
      console.log('Sample entries removed successfully');
    } catch (error) {
      console.error('Error deleting sample entries:', error);
      throw error;
    }
  }

  static generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}
