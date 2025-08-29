import { JournalEntry } from '@/types/journal';
import { AnalyticsService } from './AnalyticsService';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  category: 'writing' | 'mood' | 'consistency' | 'milestone' | 'special';
  isUnlocked: boolean;
  unlockedAt?: Date;
  progress: number; // 0-100
  targetValue: number;
  currentValue: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface Badge {
  id: string;
  name: string;
  emoji: string;
  color: string;
  description: string;
  unlockedAt: Date;
}

export class AchievementService {
  private static achievementDefinitions: Omit<Achievement, 'isUnlocked' | 'unlockedAt' | 'progress' | 'currentValue'>[] = [
    // Writing Achievements
    {
      id: 'first_entry',
      title: 'First Steps',
      description: 'Write your very first journal entry',
      emoji: '🌱',
      category: 'milestone',
      targetValue: 1,
      rarity: 'common',
    },
    {
      id: 'entries_10',
      title: 'Getting Started',
      description: 'Write 10 journal entries',
      emoji: '📝',
      category: 'milestone',
      targetValue: 10,
      rarity: 'common',
    },
    {
      id: 'entries_50',
      title: 'Dedicated Writer',
      description: 'Write 50 journal entries',
      emoji: '📚',
      category: 'milestone',
      targetValue: 50,
      rarity: 'rare',
    },
    {
      id: 'entries_100',
      title: 'Century Club',
      description: 'Write 100 journal entries',
      emoji: '💯',
      category: 'milestone',
      targetValue: 100,
      rarity: 'epic',
    },
    {
      id: 'entries_365',
      title: 'Year-Long Journey',
      description: 'Write 365 journal entries',
      emoji: '🏆',
      category: 'milestone',
      targetValue: 365,
      rarity: 'legendary',
    },

    // Writing Streak Achievements
    {
      id: 'streak_3',
      title: 'Three in a Row',
      description: 'Write for 3 consecutive days',
      emoji: '🔥',
      category: 'consistency',
      targetValue: 3,
      rarity: 'common',
    },
    {
      id: 'streak_7',
      title: 'Week Warrior',
      description: 'Write for 7 consecutive days',
      emoji: '⚡',
      category: 'consistency',
      targetValue: 7,
      rarity: 'rare',
    },
    {
      id: 'streak_30',
      title: 'Monthly Master',
      description: 'Write for 30 consecutive days',
      emoji: '🌟',
      category: 'consistency',
      targetValue: 30,
      rarity: 'epic',
    },
    {
      id: 'streak_100',
      title: 'Consistency Champion',
      description: 'Write for 100 consecutive days',
      emoji: '👑',
      category: 'consistency',
      targetValue: 100,
      rarity: 'legendary',
    },

    // Word Count Achievements
    {
      id: 'words_1000',
      title: 'Thousand Words',
      description: 'Write 1,000 total words',
      emoji: '✍️',
      category: 'writing',
      targetValue: 1000,
      rarity: 'common',
    },
    {
      id: 'words_10000',
      title: 'Word Smith',
      description: 'Write 10,000 total words',
      emoji: '📖',
      category: 'writing',
      targetValue: 10000,
      rarity: 'rare',
    },
    {
      id: 'words_50000',
      title: 'Novel Writer',
      description: 'Write 50,000 total words',
      emoji: '📕',
      category: 'writing',
      targetValue: 50000,
      rarity: 'epic',
    },
    {
      id: 'words_100000',
      title: 'Literary Master',
      description: 'Write 100,000 total words',
      emoji: '📚',
      category: 'writing',
      targetValue: 100000,
      rarity: 'legendary',
    },

    // Mood Achievements
    {
      id: 'happy_week',
      title: 'Week of Joy',
      description: 'Record happy moods for 7 days',
      emoji: '😊',
      category: 'mood',
      targetValue: 7,
      rarity: 'rare',
    },
    {
      id: 'mood_variety',
      title: 'Emotional Explorer',
      description: 'Experience all different mood types',
      emoji: '🎭',
      category: 'mood',
      targetValue: 8, // Number of different moods
      rarity: 'epic',
    },
    {
      id: 'positive_month',
      title: 'Sunshine Month',
      description: 'Stay positive for 30 days (80% happy/excited moods)',
      emoji: '☀️',
      category: 'mood',
      targetValue: 30,
      rarity: 'legendary',
    },

    // Special Achievements
    {
      id: 'long_entry',
      title: 'Storyteller',
      description: 'Write an entry with 500+ words',
      emoji: '📜',
      category: 'writing',
      targetValue: 500,
      rarity: 'rare',
    },
    {
      id: 'midnight_writer',
      title: 'Night Owl',
      description: 'Write an entry after midnight',
      emoji: '🦉',
      category: 'special',
      targetValue: 1,
      rarity: 'rare',
    },
    {
      id: 'early_bird',
      title: 'Early Bird',
      description: 'Write an entry before 6 AM',
      emoji: '🌅',
      category: 'special',
      targetValue: 1,
      rarity: 'rare',
    },
    {
      id: 'weekly_reflection',
      title: 'Weekly Reflector',
      description: 'Write every day for a complete week',
      emoji: '🔄',
      category: 'consistency',
      targetValue: 7,
      rarity: 'rare',
    },
  ];

  static calculateAchievements(entries: JournalEntry[]): Achievement[] {
    const writingAnalytics = AnalyticsService.calculateWritingAnalytics(entries);
    const moodAnalytics = AnalyticsService.calculateMoodAnalytics(entries);
    
    return this.achievementDefinitions.map(def => {
      let currentValue = 0;
      let isUnlocked = false;

      switch (def.id) {
        // Milestone achievements
        case 'first_entry':
          currentValue = entries.length > 0 ? 1 : 0;
          break;
        case 'entries_10':
        case 'entries_50':
        case 'entries_100':
        case 'entries_365':
          currentValue = writingAnalytics.totalEntries;
          break;

        // Streak achievements
        case 'streak_3':
        case 'streak_7':
        case 'streak_30':
        case 'streak_100':
          currentValue = writingAnalytics.longestStreak;
          break;

        // Word count achievements
        case 'words_1000':
        case 'words_10000':
        case 'words_50000':
        case 'words_100000':
          currentValue = writingAnalytics.totalWords;
          break;

        // Mood achievements
        case 'happy_week':
          currentValue = this.calculateHappyStreakDays(entries);
          break;
        case 'mood_variety':
          currentValue = Object.keys(moodAnalytics.moodDistribution).length;
          break;
        case 'positive_month':
          currentValue = this.calculatePositiveMonthProgress(entries);
          break;

        // Special achievements
        case 'long_entry':
          currentValue = Math.max(...entries.map(e => e.content.split(' ').length), 0);
          break;
        case 'midnight_writer':
          currentValue = this.hasWrittenAtTime(entries, 0, 6) ? 1 : 0;
          break;
        case 'early_bird':
          currentValue = this.hasWrittenAtTime(entries, 4, 6) ? 1 : 0;
          break;
        case 'weekly_reflection':
          currentValue = writingAnalytics.longestStreak >= 7 ? 7 : writingAnalytics.currentStreak;
          break;

        default:
          currentValue = 0;
      }

      isUnlocked = currentValue >= def.targetValue;
      const progress = Math.min((currentValue / def.targetValue) * 100, 100);

      return {
        ...def,
        isUnlocked,
        progress,
        currentValue,
        unlockedAt: isUnlocked ? new Date() : undefined,
      };
    });
  }

  private static calculateHappyStreakDays(entries: JournalEntry[]): number {
    if (entries.length === 0) return 0;
    
    const sortedEntries = entries
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    let maxStreak = 0;
    let currentStreak = 0;
    
    sortedEntries.forEach(entry => {
      if (entry.mood === 'happy' || entry.mood === 'excited') {
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    });
    
    return maxStreak;
  }

  private static calculatePositiveMonthProgress(entries: JournalEntry[]): number {
    if (entries.length < 30) return 0;
    
    const recentEntries = entries
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 30);
    
    const positiveEntries = recentEntries.filter(
      entry => entry.mood === 'happy' || entry.mood === 'excited'
    );
    
    const positivePercentage = (positiveEntries.length / recentEntries.length) * 100;
    return positivePercentage >= 80 ? 30 : 0;
  }

  private static hasWrittenAtTime(entries: JournalEntry[], startHour: number, endHour: number): boolean {
    return entries.some(entry => {
      const hour = new Date(entry.createdAt).getHours();
      return hour >= startHour && hour < endHour;
    });
  }

  static getUnlockedBadges(achievements: Achievement[]): Badge[] {
    return achievements
      .filter(achievement => achievement.isUnlocked)
      .map(achievement => ({
        id: achievement.id,
        name: achievement.title,
        emoji: achievement.emoji,
        color: this.getRarityColor(achievement.rarity),
        description: achievement.description,
        unlockedAt: achievement.unlockedAt || new Date(),
      }));
  }

  private static getRarityColor(rarity: Achievement['rarity']): string {
    switch (rarity) {
      case 'common': return '#8B5A3C';
      case 'rare': return '#3B82F6';
      case 'epic': return '#8B5CF6';
      case 'legendary': return '#F59E0B';
      default: return '#6B7280';
    }
  }

  static getAchievementsByCategory(achievements: Achievement[]): Record<string, Achievement[]> {
    return achievements.reduce((acc, achievement) => {
      const category = achievement.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(achievement);
      return acc;
    }, {} as Record<string, Achievement[]>);
  }

  static getNextAchievements(achievements: Achievement[], limit: number = 3): Achievement[] {
    return achievements
      .filter(a => !a.isUnlocked && a.progress > 0)
      .sort((a, b) => b.progress - a.progress)
      .slice(0, limit);
  }

  static getRecentlyUnlocked(achievements: Achievement[], daysSince: number = 7): Achievement[] {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysSince);
    
    return achievements
      .filter(a => a.isUnlocked && a.unlockedAt && a.unlockedAt >= cutoffDate)
      .sort((a, b) => (b.unlockedAt?.getTime() || 0) - (a.unlockedAt?.getTime() || 0));
  }
}
