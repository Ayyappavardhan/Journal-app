import { JournalEntry } from '@/types/journal';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Goal {
  id: string;
  title: string;
  description: string;
  type: 'writing_streak' | 'daily_words' | 'weekly_entries' | 'monthly_entries' | 'mood_consistency' | 'custom';
  target: number;
  current: number;
  unit: string;
  timeframe: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'ongoing';
  startDate: Date;
  endDate?: Date;
  isActive: boolean;
  isCompleted: boolean;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  category: 'consistency' | 'volume' | 'quality' | 'wellness';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  reward?: string;
  color: string;
}

export interface GoalTemplate {
  id: string;
  title: string;
  description: string;
  type: Goal['type'];
  suggestedTarget: number;
  unit: string;
  timeframe: Goal['timeframe'];
  category: Goal['category'];
  difficulty: Goal['difficulty'];
  icon: string;
  color: string;
  tips: string[];
}

const GOAL_STORAGE_KEY = '@journal_goals';

export class GoalService {
  // Predefined goal templates
  private static templates: GoalTemplate[] = [
    // Consistency Goals
    {
      id: 'daily_writing',
      title: 'Daily Writing Habit',
      description: 'Write in your journal every day',
      type: 'writing_streak',
      suggestedTarget: 7,
      unit: 'days',
      timeframe: 'ongoing',
      category: 'consistency',
      difficulty: 'easy',
      icon: '📝',
      color: '#22C55E',
      tips: [
        'Set a specific time each day for writing',
        'Start with just 5 minutes if needed',
        'Keep your journal easily accessible'
      ]
    },
    {
      id: 'week_warrior',
      title: 'Week Warrior',
      description: 'Maintain a 30-day writing streak',
      type: 'writing_streak',
      suggestedTarget: 30,
      unit: 'days',
      timeframe: 'ongoing',
      category: 'consistency',
      difficulty: 'hard',
      icon: '🔥',
      color: '#F59E0B',
      tips: [
        'Use reminders to stay consistent',
        'Write even if just a few words',
        'Celebrate weekly milestones'
      ]
    },
    
    // Volume Goals
    {
      id: 'daily_words',
      title: 'Daily Word Target',
      description: 'Write a specific number of words each day',
      type: 'daily_words',
      suggestedTarget: 100,
      unit: 'words',
      timeframe: 'daily',
      category: 'volume',
      difficulty: 'medium',
      icon: '✍️',
      color: '#3B82F6',
      tips: [
        'Quality over quantity - focus on meaningful content',
        'Use prompts if you get stuck',
        'Track your progress to stay motivated'
      ]
    },
    {
      id: 'weekly_entries',
      title: 'Weekly Entry Goal',
      description: 'Write a certain number of entries each week',
      type: 'weekly_entries',
      suggestedTarget: 5,
      unit: 'entries',
      timeframe: 'weekly',
      category: 'volume',
      difficulty: 'medium',
      icon: '📚',
      color: '#8B5CF6',
      tips: [
        'Spread entries throughout the week',
        'Vary your writing times and topics',
        'Quality matters more than hitting exact numbers'
      ]
    },
    {
      id: 'monthly_challenge',
      title: 'Monthly Writing Challenge',
      description: 'Complete a set number of entries each month',
      type: 'monthly_entries',
      suggestedTarget: 20,
      unit: 'entries',
      timeframe: 'monthly',
      category: 'volume',
      difficulty: 'hard',
      icon: '🎯',
      color: '#EF4444',
      tips: [
        'Plan your writing schedule at the start of each month',
        'Mix different types of entries (daily, reflection, goals)',
        'Use the last week of the month to catch up if needed'
      ]
    },

    // Wellness Goals
    {
      id: 'mood_tracking',
      title: 'Mood Awareness',
      description: 'Track your mood consistently for better self-awareness',
      type: 'mood_consistency',
      suggestedTarget: 14,
      unit: 'days',
      timeframe: 'ongoing',
      category: 'wellness',
      difficulty: 'easy',
      icon: '😊',
      color: '#10B981',
      tips: [
        'Be honest about your emotions',
        'Look for patterns in your mood data',
        'Use insights to improve your well-being'
      ]
    },
    {
      id: 'positive_focus',
      title: 'Gratitude & Positivity',
      description: 'Focus on positive thoughts and gratitude',
      type: 'custom',
      suggestedTarget: 10,
      unit: 'positive entries',
      timeframe: 'monthly',
      category: 'wellness',
      difficulty: 'medium',
      icon: '✨',
      color: '#F59E0B',
      tips: [
        'End each entry with something you\'re grateful for',
        'Focus on positive experiences and growth',
        'Celebrate small wins and progress'
      ]
    },

    // Quality Goals
    {
      id: 'deep_reflection',
      title: 'Deep Reflection',
      description: 'Write longer, more thoughtful entries',
      type: 'daily_words',
      suggestedTarget: 300,
      unit: 'words per entry',
      timeframe: 'ongoing',
      category: 'quality',
      difficulty: 'expert',
      icon: '🤔',
      color: '#6366F1',
      tips: [
        'Ask yourself deeper questions',
        'Explore your thoughts and feelings in detail',
        'Connect current events to past experiences'
      ]
    }
  ];

  // Get all goal templates
  static getGoalTemplates(): GoalTemplate[] {
    return this.templates;
  }

  // Get templates by category
  static getTemplatesByCategory(category: Goal['category']): GoalTemplate[] {
    return this.templates.filter(template => template.category === category);
  }

  // Create a new goal from template
  static createGoalFromTemplate(template: GoalTemplate, customTarget?: number): Goal {
    const now = new Date();
    return {
      id: `goal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: template.title,
      description: template.description,
      type: template.type,
      target: customTarget || template.suggestedTarget,
      current: 0,
      unit: template.unit,
      timeframe: template.timeframe,
      startDate: now,
      endDate: this.calculateEndDate(now, template.timeframe),
      isActive: true,
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
      category: template.category,
      difficulty: template.difficulty,
      color: template.color,
    };
  }

  // Calculate end date based on timeframe
  private static calculateEndDate(startDate: Date, timeframe: Goal['timeframe']): Date | undefined {
    const date = new Date(startDate);
    switch (timeframe) {
      case 'weekly':
        date.setDate(date.getDate() + 7);
        return date;
      case 'monthly':
        date.setMonth(date.getMonth() + 1);
        return date;
      case 'yearly':
        date.setFullYear(date.getFullYear() + 1);
        return date;
      case 'daily':
      case 'ongoing':
      default:
        return undefined; // No end date for daily/ongoing goals
    }
  }

  // Save goals to storage
  static async saveGoals(goals: Goal[]): Promise<void> {
    try {
      const serializedGoals = JSON.stringify(goals.map(goal => ({
        ...goal,
        startDate: goal.startDate.toISOString(),
        endDate: goal.endDate?.toISOString(),
        createdAt: goal.createdAt.toISOString(),
        updatedAt: goal.updatedAt.toISOString(),
        completedAt: goal.completedAt?.toISOString(),
      })));
      await AsyncStorage.setItem(GOAL_STORAGE_KEY, serializedGoals);
    } catch (error) {
      console.error('Error saving goals:', error);
      throw new Error('Failed to save goals');
    }
  }

  // Load goals from storage
  static async loadGoals(): Promise<Goal[]> {
    try {
      const serializedGoals = await AsyncStorage.getItem(GOAL_STORAGE_KEY);
      if (!serializedGoals) return [];

      const goals = JSON.parse(serializedGoals);
      return goals.map((goal: any) => ({
        ...goal,
        startDate: new Date(goal.startDate),
        endDate: goal.endDate ? new Date(goal.endDate) : undefined,
        createdAt: new Date(goal.createdAt),
        updatedAt: new Date(goal.updatedAt),
        completedAt: goal.completedAt ? new Date(goal.completedAt) : undefined,
      }));
    } catch (error) {
      console.error('Error loading goals:', error);
      return [];
    }
  }

  // Update goal progress based on journal entries
  static updateGoalProgress(goals: Goal[], entries: JournalEntry[]): Goal[] {
    const now = new Date();
    
    return goals.map(goal => {
      if (!goal.isActive || goal.isCompleted) return goal;

      let newCurrent = 0;
      let isCompleted = false;

      switch (goal.type) {
        case 'writing_streak':
          newCurrent = this.calculateCurrentStreak(entries);
          break;

        case 'daily_words':
          newCurrent = this.calculateDailyWordAverage(entries, goal.timeframe);
          break;

        case 'weekly_entries':
          newCurrent = this.calculateWeeklyEntries(entries);
          break;

        case 'monthly_entries':
          newCurrent = this.calculateMonthlyEntries(entries);
          break;

        case 'mood_consistency':
          newCurrent = this.calculateMoodConsistency(entries);
          break;

        case 'custom':
          // Custom goals need manual updates or specific logic
          break;
      }

      isCompleted = newCurrent >= goal.target;

      return {
        ...goal,
        current: newCurrent,
        isCompleted,
        completedAt: isCompleted && !goal.isCompleted ? now : goal.completedAt,
        updatedAt: now,
      };
    });
  }

  // Calculate current writing streak
  private static calculateCurrentStreak(entries: JournalEntry[]): number {
    if (entries.length === 0) return 0;

    const sortedEntries = entries
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    let streak = 0;
    const today = new Date();
    let checkDate = new Date(today);

    // Check if we wrote today or yesterday (to account for late night writing)
    const todayStr = today.toDateString();
    const yesterdayStr = new Date(today.getTime() - 24 * 60 * 60 * 1000).toDateString();
    
    let hasRecentEntry = false;
    for (const entry of sortedEntries) {
      const entryDateStr = new Date(entry.date).toDateString();
      if (entryDateStr === todayStr || entryDateStr === yesterdayStr) {
        hasRecentEntry = true;
        break;
      }
    }

    if (!hasRecentEntry) return 0;

    // Count consecutive days
    for (let i = 0; i < sortedEntries.length; i++) {
      const entryDate = new Date(sortedEntries[i].date);
      const checkDateStr = checkDate.toDateString();
      const entryDateStr = entryDate.toDateString();

      if (entryDateStr === checkDateStr) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        // Check if this entry is from the previous day
        const prevDay = new Date(checkDate);
        prevDay.setDate(prevDay.getDate() - 1);
        if (entryDateStr === prevDay.toDateString()) {
          streak++;
          checkDate = prevDay;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }

    return streak;
  }

  // Calculate daily word average
  private static calculateDailyWordAverage(entries: JournalEntry[], timeframe: Goal['timeframe']): number {
    if (entries.length === 0) return 0;

    const now = new Date();
    let filterDate = new Date();

    switch (timeframe) {
      case 'daily':
        filterDate.setDate(now.getDate() - 1);
        break;
      case 'weekly':
        filterDate.setDate(now.getDate() - 7);
        break;
      case 'monthly':
        filterDate.setMonth(now.getMonth() - 1);
        break;
      default:
        filterDate.setDate(now.getDate() - 7); // Default to weekly
    }

    const recentEntries = entries.filter(entry => new Date(entry.date) >= filterDate);
    if (recentEntries.length === 0) return 0;

    const totalWords = recentEntries.reduce((sum, entry) => {
      return sum + (entry.content?.split(' ').filter(word => word.length > 0).length || 0);
    }, 0);

    return Math.round(totalWords / recentEntries.length);
  }

  // Calculate weekly entries
  private static calculateWeeklyEntries(entries: JournalEntry[]): number {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    return entries.filter(entry => new Date(entry.date) >= weekAgo).length;
  }

  // Calculate monthly entries
  private static calculateMonthlyEntries(entries: JournalEntry[]): number {
    const now = new Date();
    const monthAgo = new Date();
    monthAgo.setMonth(now.getMonth() - 1);
    
    return entries.filter(entry => new Date(entry.date) >= monthAgo).length;
  }

  // Calculate mood consistency
  private static calculateMoodConsistency(entries: JournalEntry[]): number {
    const now = new Date();
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    
    const recentEntries = entries.filter(entry => new Date(entry.date) >= twoWeeksAgo);
    return recentEntries.length;
  }

  // Get active goals
  static getActiveGoals(goals: Goal[]): Goal[] {
    return goals.filter(goal => goal.isActive && !goal.isCompleted);
  }

  // Get completed goals
  static getCompletedGoals(goals: Goal[]): Goal[] {
    return goals.filter(goal => goal.isCompleted);
  }

  // Get goals by category
  static getGoalsByCategory(goals: Goal[], category: Goal['category']): Goal[] {
    return goals.filter(goal => goal.category === category);
  }

  // Calculate goal progress percentage
  static getProgressPercentage(goal: Goal): number {
    return Math.min((goal.current / goal.target) * 100, 100);
  }

  // Check if goal is overdue
  static isGoalOverdue(goal: Goal): boolean {
    if (!goal.endDate) return false;
    return new Date() > goal.endDate && !goal.isCompleted;
  }

  // Get goal status
  static getGoalStatus(goal: Goal): 'active' | 'completed' | 'overdue' | 'paused' {
    if (!goal.isActive) return 'paused';
    if (goal.isCompleted) return 'completed';
    if (this.isGoalOverdue(goal)) return 'overdue';
    return 'active';
  }
}
