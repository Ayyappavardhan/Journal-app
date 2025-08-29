import { JournalEntry } from '@/types/journal';

export interface WritingAnalytics {
  totalEntries: number;
  totalWords: number;
  averageWordsPerEntry: number;
  currentStreak: number;
  longestStreak: number;
  entriesThisWeek: number;
  entriesThisMonth: number;
  mostActiveDay: string;
  averageEntriesPerWeek: number;
}

export interface MoodAnalytics {
  moodDistribution: { [key: string]: number };
  moodTrends: { date: string; mood: string; count: number }[];
  happyDaysPercentage: number;
  moodByDayOfWeek: { [key: string]: { [mood: string]: number } };
  moodStreaks: { mood: string; currentStreak: number; longestStreak: number }[];
}

export interface TimeAnalytics {
  writingByHour: { hour: number; count: number }[];
  writingByDayOfWeek: { day: string; count: number; avgWords: number }[];
  writingByMonth: { month: string; count: number; avgWords: number }[];
  peakWritingHour: number;
  mostActiveWritingDay: string;
}

export interface InsightData {
  writingPatterns: string[];
  moodInsights: string[];
  achievements: string[];
  recommendations: string[];
}

export class AnalyticsService {
  // Calculate comprehensive writing analytics
  static calculateWritingAnalytics(entries: JournalEntry[]): WritingAnalytics {
    if (entries.length === 0) {
      return {
        totalEntries: 0,
        totalWords: 0,
        averageWordsPerEntry: 0,
        currentStreak: 0,
        longestStreak: 0,
        entriesThisWeek: 0,
        entriesThisMonth: 0,
        mostActiveDay: '',
        averageEntriesPerWeek: 0,
      };
    }

    // Sort entries by date
    const sortedEntries = entries.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Calculate word counts
    const wordCounts = entries.map(entry => this.countWords(entry.content));
    const totalWords = wordCounts.reduce((sum, count) => sum + count, 0);
    const averageWordsPerEntry = Math.round(totalWords / entries.length);

    // Calculate streaks
    const { currentStreak, longestStreak } = this.calculateStreaks(sortedEntries);

    // Calculate recent entries
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const entriesThisWeek = entries.filter(entry => new Date(entry.date) >= oneWeekAgo).length;
    const entriesThisMonth = entries.filter(entry => new Date(entry.date) >= oneMonthAgo).length;

    // Find most active day
    const dayDistribution = this.getDayDistribution(entries);
    const mostActiveDay = Object.entries(dayDistribution)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || '';

    // Calculate average entries per week
    const firstEntryDate = new Date(sortedEntries[0].date);
    const weeksSinceFirst = Math.max(1, Math.floor((now.getTime() - firstEntryDate.getTime()) / (7 * 24 * 60 * 60 * 1000)));
    const averageEntriesPerWeek = Math.round(entries.length / weeksSinceFirst * 10) / 10;

    return {
      totalEntries: entries.length,
      totalWords,
      averageWordsPerEntry,
      currentStreak,
      longestStreak,
      entriesThisWeek,
      entriesThisMonth,
      mostActiveDay,
      averageEntriesPerWeek,
    };
  }

  // Calculate mood analytics
  static calculateMoodAnalytics(entries: JournalEntry[]): MoodAnalytics {
    if (entries.length === 0) {
      return {
        moodDistribution: {},
        moodTrends: [],
        happyDaysPercentage: 0,
        moodByDayOfWeek: {},
        moodStreaks: [],
      };
    }

    // Mood distribution
    const moodDistribution: { [key: string]: number } = {};
    entries.forEach(entry => {
      moodDistribution[entry.mood] = (moodDistribution[entry.mood] || 0) + 1;
    });

    // Mood trends over time
    const moodTrends = this.calculateMoodTrends(entries);

    // Happy days percentage
    const happyMoods = ['happy', 'excited'];
    const happyEntries = entries.filter(entry => happyMoods.includes(entry.mood));
    const happyDaysPercentage = Math.round((happyEntries.length / entries.length) * 100);

    // Mood by day of week
    const moodByDayOfWeek = this.getMoodByDayOfWeek(entries);

    // Mood streaks
    const moodStreaks = this.calculateMoodStreaks(entries);

    return {
      moodDistribution,
      moodTrends,
      happyDaysPercentage,
      moodByDayOfWeek,
      moodStreaks,
    };
  }

  // Calculate time-based analytics
  static calculateTimeAnalytics(entries: JournalEntry[]): TimeAnalytics {
    if (entries.length === 0) {
      return {
        writingByHour: [],
        writingByDayOfWeek: [],
        writingByMonth: [],
        peakWritingHour: 0,
        mostActiveWritingDay: '',
      };
    }

    // Writing by hour
    const writingByHour = this.getWritingByHour(entries);
    const peakWritingHour = writingByHour.sort((a, b) => b.count - a.count)[0]?.hour || 0;

    // Writing by day of week
    const writingByDayOfWeek = this.getWritingByDayOfWeek(entries);
    const mostActiveWritingDay = writingByDayOfWeek.sort((a, b) => b.count - a.count)[0]?.day || '';

    // Writing by month
    const writingByMonth = this.getWritingByMonth(entries);

    return {
      writingByHour,
      writingByDayOfWeek,
      writingByMonth,
      peakWritingHour,
      mostActiveWritingDay,
    };
  }

  // Generate personalized insights
  static generateInsights(entries: JournalEntry[]): InsightData {
    if (entries.length === 0) {
      return {
        writingPatterns: [],
        moodInsights: [],
        achievements: [],
        recommendations: [],
      };
    }

    const writingAnalytics = this.calculateWritingAnalytics(entries);
    const moodAnalytics = this.calculateMoodAnalytics(entries);
    const timeAnalytics = this.calculateTimeAnalytics(entries);

    const writingPatterns: string[] = [];
    const moodInsights: string[] = [];
    const achievements: string[] = [];
    const recommendations: string[] = [];

    // Writing pattern insights
    if (writingAnalytics.currentStreak >= 7) {
      writingPatterns.push(`🔥 You're on a ${writingAnalytics.currentStreak}-day writing streak!`);
    }
    
    if (writingAnalytics.averageWordsPerEntry > 100) {
      writingPatterns.push(`📝 You write detailed entries with an average of ${writingAnalytics.averageWordsPerEntry} words.`);
    }

    if (timeAnalytics.mostActiveWritingDay) {
      writingPatterns.push(`📅 ${timeAnalytics.mostActiveWritingDay}s are your most productive writing days.`);
    }

    // Mood insights
    if (moodAnalytics.happyDaysPercentage > 60) {
      moodInsights.push(`✨ You're in a positive headspace ${moodAnalytics.happyDaysPercentage}% of the time!`);
    }

    const dominantMood = Object.entries(moodAnalytics.moodDistribution)
      .sort(([,a], [,b]) => b - a)[0];
    if (dominantMood) {
      moodInsights.push(`🎯 Your most common mood is ${dominantMood[0]} (${dominantMood[1]} entries).`);
    }

    // Achievements
    if (writingAnalytics.totalEntries >= 10) {
      achievements.push('🏆 Dedicated Journalist - 10+ entries');
    }
    if (writingAnalytics.totalEntries >= 50) {
      achievements.push('📚 Prolific Writer - 50+ entries');
    }
    if (writingAnalytics.longestStreak >= 30) {
      achievements.push('🔥 Streak Master - 30+ day streak');
    }

    // Recommendations
    if (writingAnalytics.currentStreak === 0) {
      recommendations.push('Start a writing streak by journaling today!');
    }
    if (writingAnalytics.averageWordsPerEntry < 50) {
      recommendations.push('Try writing longer entries to capture more details.');
    }
    if (writingAnalytics.entriesThisWeek < 3) {
      recommendations.push('Aim for 3-4 entries per week for better consistency.');
    }

    return {
      writingPatterns,
      moodInsights,
      achievements,
      recommendations,
    };
  }

  // Helper methods
  private static countWords(text: string): number {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  }

  private static calculateStreaks(sortedEntries: JournalEntry[]): { currentStreak: number; longestStreak: number } {
    if (sortedEntries.length === 0) return { currentStreak: 0, longestStreak: 0 };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 1;
    
    // Check current streak from today backwards
    let checkDate = new Date(today);
    const entryDates = sortedEntries.map(entry => {
      const date = new Date(entry.date);
      date.setHours(0, 0, 0, 0);
      return date.getTime();
    });

    // Check if there's an entry today or yesterday to start counting
    const todayTime = today.getTime();
    const yesterdayTime = todayTime - 24 * 60 * 60 * 1000;
    
    if (entryDates.includes(todayTime)) {
      currentStreak = 1;
      checkDate.setDate(checkDate.getDate() - 1);
    } else if (entryDates.includes(yesterdayTime)) {
      currentStreak = 1;
      checkDate = new Date(yesterdayTime - 24 * 60 * 60 * 1000);
    } else {
      currentStreak = 0;
    }

    // Continue checking backwards for current streak
    while (currentStreak > 0 && entryDates.includes(checkDate.getTime())) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    // Calculate longest streak
    for (let i = 1; i < sortedEntries.length; i++) {
      const prevDate = new Date(sortedEntries[i - 1].date);
      const currDate = new Date(sortedEntries[i].date);
      const daysDiff = Math.floor((currDate.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000));
      
      if (daysDiff <= 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    return { currentStreak, longestStreak };
  }

  private static getDayDistribution(entries: JournalEntry[]): { [key: string]: number } {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const distribution: { [key: string]: number } = {};
    
    entries.forEach(entry => {
      const dayName = dayNames[new Date(entry.date).getDay()];
      distribution[dayName] = (distribution[dayName] || 0) + 1;
    });
    
    return distribution;
  }

  private static calculateMoodTrends(entries: JournalEntry[]): { date: string; mood: string; count: number }[] {
    // Group entries by date and mood
    const trends: { [key: string]: { [mood: string]: number } } = {};
    
    entries.forEach(entry => {
      const dateKey = new Date(entry.date).toDateString();
      if (!trends[dateKey]) trends[dateKey] = {};
      trends[dateKey][entry.mood] = (trends[dateKey][entry.mood] || 0) + 1;
    });

    // Convert to array format
    const result: { date: string; mood: string; count: number }[] = [];
    Object.entries(trends).forEach(([date, moods]) => {
      Object.entries(moods).forEach(([mood, count]) => {
        result.push({ date, mood, count });
      });
    });

    return result.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  private static getMoodByDayOfWeek(entries: JournalEntry[]): { [key: string]: { [mood: string]: number } } {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const result: { [key: string]: { [mood: string]: number } } = {};
    
    dayNames.forEach(day => {
      result[day] = {};
    });

    entries.forEach(entry => {
      const dayName = dayNames[new Date(entry.date).getDay()];
      result[dayName][entry.mood] = (result[dayName][entry.mood] || 0) + 1;
    });

    return result;
  }

  private static calculateMoodStreaks(entries: JournalEntry[]): { mood: string; currentStreak: number; longestStreak: number }[] {
    const moods = ['happy', 'excited', 'neutral', 'sad', 'anxious'];
    const streaks: { mood: string; currentStreak: number; longestStreak: number }[] = [];

    moods.forEach(mood => {
      const moodEntries = entries.filter(entry => entry.mood === mood)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      
      const { currentStreak, longestStreak } = this.calculateStreaks(moodEntries);
      streaks.push({ mood, currentStreak, longestStreak });
    });

    return streaks;
  }

  private static getWritingByHour(entries: JournalEntry[]): { hour: number; count: number }[] {
    const hourCounts: { [key: number]: number } = {};
    
    entries.forEach(entry => {
      const hour = new Date(entry.date).getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });

    return Array.from({ length: 24 }, (_, hour) => ({
      hour,
      count: hourCounts[hour] || 0,
    }));
  }

  private static getWritingByDayOfWeek(entries: JournalEntry[]): { day: string; count: number; avgWords: number }[] {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayData: { [key: string]: { count: number; totalWords: number } } = {};
    
    dayNames.forEach(day => {
      dayData[day] = { count: 0, totalWords: 0 };
    });

    entries.forEach(entry => {
      const dayName = dayNames[new Date(entry.date).getDay()];
      dayData[dayName].count++;
      dayData[dayName].totalWords += this.countWords(entry.content);
    });

    return dayNames.map(day => ({
      day,
      count: dayData[day].count,
      avgWords: dayData[day].count > 0 ? Math.round(dayData[day].totalWords / dayData[day].count) : 0,
    }));
  }

  private static getWritingByMonth(entries: JournalEntry[]): { month: string; count: number; avgWords: number }[] {
    const monthData: { [key: string]: { count: number; totalWords: number } } = {};
    
    entries.forEach(entry => {
      const date = new Date(entry.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthData[monthKey]) {
        monthData[monthKey] = { count: 0, totalWords: 0 };
      }
      
      monthData[monthKey].count++;
      monthData[monthKey].totalWords += this.countWords(entry.content);
    });

    return Object.entries(monthData)
      .map(([month, data]) => ({
        month,
        count: data.count,
        avgWords: data.count > 0 ? Math.round(data.totalWords / data.count) : 0,
      }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }
}
