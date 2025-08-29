import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { AchievementService } from '@/services/AchievementService';
import { InsightData, MoodAnalytics, TimeAnalytics, WritingAnalytics } from '@/services/AnalyticsService';
import { MOOD_OPTIONS } from '@/utils/journal';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AchievementSummary, BadgeDisplay } from './AchievementComponents';
import { BarChart, DonutChart, ProgressRing } from './Charts';
import { ProductivityInsights, SeasonalAnalysis, TimeHeatmap } from './TimeInsights';

interface AnalyticsCardProps {
  title: string;
  children: React.ReactNode;
}

export const AnalyticsCard: React.FC<AnalyticsCardProps> = ({ title, children }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
      <Text style={[styles.cardTitle, { color: colors.text }]}>{title}</Text>
      {children}
    </View>
  );
};

interface WritingStatsProps {
  analytics: WritingAnalytics;
}

export const WritingStats: React.FC<WritingStatsProps> = ({ analytics }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <AnalyticsCard title="Writing Statistics">
      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.tint }]}>{analytics.totalEntries}</Text>
          <Text style={[styles.statLabel, { color: colors.text }]}>Total Entries</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.tint }]}>{analytics.totalWords.toLocaleString()}</Text>
          <Text style={[styles.statLabel, { color: colors.text }]}>Total Words</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.tint }]}>{analytics.averageWordsPerEntry}</Text>
          <Text style={[styles.statLabel, { color: colors.text }]}>Avg Words/Entry</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.tint }]}>{analytics.currentStreak}</Text>
          <Text style={[styles.statLabel, { color: colors.text }]}>Current Streak</Text>
        </View>
      </View>

      {/* Streak Progress Ring */}
      <View style={styles.progressContainer}>
        <ProgressRing
          progress={(analytics.currentStreak / 30) * 100} // Progress toward 30-day goal
          size={120}
          color={colors.tint}
          backgroundColor={colors.border}
        >
          <View style={styles.progressContent}>
            <Text style={[styles.progressNumber, { color: colors.tint }]}>{analytics.currentStreak}</Text>
            <Text style={[styles.progressLabel, { color: colors.text }]}>Day Streak</Text>
          </View>
        </ProgressRing>
      </View>
    </AnalyticsCard>
  );
};

interface MoodTrendsProps {
  analytics: MoodAnalytics;
}

export const MoodTrends: React.FC<MoodTrendsProps> = ({ analytics }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Check if there's any mood data
  const hasData = Object.keys(analytics.moodDistribution).length > 0;
  
  if (!hasData) {
    return (
      <AnalyticsCard title="Mood Insights">
        <Text style={[styles.noInsights, { color: colors.muted }]}>
          Start tracking your moods to discover emotional patterns and trends
        </Text>
      </AnalyticsCard>
    );
  }

  // Prepare data for mood distribution chart
  const moodData = MOOD_OPTIONS.map(mood => ({
    label: mood.label,
    value: analytics.moodDistribution[mood.value] || 0,
    color: mood.color,
  })).filter(item => item.value > 0);

  // Prepare data for day of week analysis
  const dayOfWeekData = Object.entries(analytics.moodByDayOfWeek).map(([day, moods]) => {
    const totalMoods = Object.values(moods).reduce((sum, count) => sum + count, 0);
    const happyMoods = (moods.happy || 0) + (moods.excited || 0);
    const positivityRate = totalMoods > 0 ? Math.round((happyMoods / totalMoods) * 100) : 0;
    
    return {
      label: day,
      value: positivityRate,
      color: colors.tint,
    };
  });

  return (
    <AnalyticsCard title="Mood Insights">
      {/* Happiness Percentage */}
      <View style={styles.happinessContainer}>
        <ProgressRing
          progress={analytics.happyDaysPercentage}
          size={100}
          color="#FFD93D"
          backgroundColor={colors.border}
        >
          <View style={styles.progressContent}>
            <Text style={[styles.progressNumber, { color: '#FFD93D' }]}>{analytics.happyDaysPercentage}%</Text>
            <Text style={[styles.progressLabel, { color: colors.text }]}>Happy</Text>
          </View>
        </ProgressRing>
        <Text style={[styles.happinessText, { color: colors.text }]}>
          You&apos;ve been in a positive mood {analytics.happyDaysPercentage}% of the time!
        </Text>
      </View>

      {/* Mood Distribution */}
      {moodData.length > 0 && (
        <>
          <Text style={[styles.chartTitle, { color: colors.text }]}>Mood Distribution</Text>
          <DonutChart
            data={moodData}
            size={200}
            showLabels={true}
          />
        </>
      )}

      {/* Positivity by Day of Week */}
      {dayOfWeekData.length > 0 && (
        <>
          <Text style={[styles.chartTitle, { color: colors.text }]}>Positivity by Day</Text>
          <BarChart
            data={dayOfWeekData}
            height={120}
            maxValue={100}
            showValues={true}
          />
        </>
      )}
    </AnalyticsCard>
  );
};

interface WritingPatternsProps {
  timeAnalytics: TimeAnalytics;
  entries: any[]; // JournalEntry[]
}

export const WritingPatterns: React.FC<WritingPatternsProps> = ({ timeAnalytics, entries }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <>
      {/* Enhanced Time Analysis */}
      <TimeHeatmap timeAnalytics={timeAnalytics} />
      
      {/* Productivity Insights */}
      <ProductivityInsights timeAnalytics={timeAnalytics} entries={entries} />
      
      {/* Seasonal Analysis */}
      <SeasonalAnalysis entries={entries} />
      
      {/* Original Pattern Analysis */}
      <AnalyticsCard title="Writing Patterns Summary">
        <View style={styles.patternStats}>
          {timeAnalytics.peakWritingHour > 0 && (
            <View style={styles.statItem}>
              <Text style={[styles.statEmoji]}>⏰</Text>
              <Text style={[styles.statLabel, { color: colors.text }]}>
                Peak Hour: {timeAnalytics.peakWritingHour}:00
              </Text>
            </View>
          )}
          
          {timeAnalytics.mostActiveWritingDay && (
            <View style={styles.statItem}>
              <Text style={[styles.statEmoji]}>📅</Text>
              <Text style={[styles.statLabel, { color: colors.text }]}>
                Most Active: {timeAnalytics.mostActiveWritingDay}
              </Text>
            </View>
          )}

          {!timeAnalytics.mostActiveWritingDay && timeAnalytics.peakWritingHour === 0 && (
            <Text style={[styles.noInsights, { color: colors.muted }]}>
              Write more entries to discover your patterns!
            </Text>
          )}
        </View>
      </AnalyticsCard>
    </>
  );
};

interface AchievementsProps {
  entries: any[]; // JournalEntry[] - using any to avoid import issues
  insights: InsightData;
  writingAnalytics: WritingAnalytics;
}

export const Achievements: React.FC<AchievementsProps> = ({ entries, insights, writingAnalytics }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Calculate achievements using the new service
  const achievements = AchievementService.calculateAchievements(entries);
  const recentlyUnlocked = AchievementService.getRecentlyUnlocked(achievements);
  const nextAchievements = AchievementService.getNextAchievements(achievements);

  return (
    <>
      {/* Achievement Summary */}
      <AchievementSummary achievements={achievements} />
      
      {/* Recently Unlocked Badges */}
      {recentlyUnlocked.length > 0 && (
        <BadgeDisplay 
          badges={recentlyUnlocked.map(a => ({
            id: a.id,
            name: a.title,
            emoji: a.emoji,
            color: a.rarity === 'legendary' ? '#F59E0B' : colors.tint,
            description: a.description,
            unlockedAt: a.unlockedAt || new Date()
          }))}
          title="🎉 Recently Unlocked"
        />
      )}

      {/* Next Achievements to Unlock */}
      {nextAchievements.length > 0 && (
        <AnalyticsCard title="🎯 Close to Unlocking">
          {nextAchievements.map((achievement) => (
            <View key={achievement.id} style={[styles.nextAchievement, { borderColor: colors.border }]}>
              <Text style={styles.achievementEmoji}>{achievement.emoji}</Text>
              <View style={styles.nextAchievementInfo}>
                <Text style={[styles.nextAchievementTitle, { color: colors.text }]}>
                  {achievement.title}
                </Text>
                <Text style={[styles.nextAchievementProgress, { color: colors.tint }]}>
                  {achievement.currentValue} / {achievement.targetValue} ({Math.round(achievement.progress)}%)
                </Text>
              </View>
            </View>
          ))}
        </AnalyticsCard>
      )}

      {/* Achievement Categories */}
      {achievements.length === 0 && (
        <AnalyticsCard title="Achievements">
          <Text style={[styles.noAchievements, { color: colors.muted }]}>
            Write your first journal entry to start unlocking achievements! 🏆
          </Text>
        </AnalyticsCard>
      )}
    </>
  );
};

interface PersonalInsightsProps {
  insights: InsightData;
}

export const PersonalInsights: React.FC<PersonalInsightsProps> = ({ insights }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const allInsights = [
    ...insights.writingPatterns,
    ...insights.moodInsights,
  ];

  return (
    <AnalyticsCard title="Personal Insights">
      {allInsights.length > 0 ? (
        <View style={styles.insightsList}>
          {allInsights.map((insight, index) => (
            <Text key={index} style={[styles.insightText, { color: colors.text }]}>
              {insight}
            </Text>
          ))}
        </View>
      ) : (
        <Text style={[styles.noInsights, { color: colors.muted }]}>
          Write more entries to discover personalized insights about your journaling patterns.
        </Text>
      )}

      {insights.recommendations.length > 0 && (
        <>
          <Text style={[styles.recommendationsTitle, { color: colors.text }]}>
            Recommendations
          </Text>
          {insights.recommendations.map((rec, index) => (
            <Text key={index} style={[styles.recommendationText, { color: colors.tint }]}>
              💡 {rec}
            </Text>
          ))}
        </>
      )}
    </AnalyticsCard>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 20,
    marginVertical: 10,
    marginHorizontal: 0,
    borderWidth: 0.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    fontFamily: 'CourierPrime',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    minWidth: '45%',
    marginBottom: 15,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'CourierPrime',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 5,
    textAlign: 'center',
    fontFamily: 'CourierPrime',
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 5,
  },
  progressContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  progressContent: {
    alignItems: 'center',
  },
  progressNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'CourierPrime',
  },
  progressLabel: {
    fontSize: 12,
    fontFamily: 'CourierPrime',
  },
  happinessContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  happinessText: {
    textAlign: 'center',
    marginTop: 10,
    fontSize: 14,
    fontFamily: 'CourierPrime',
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
    fontFamily: 'CourierPrime',
  },
  patternStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  achievementsList: {
    gap: 10,
  },
  achievementItem: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  achievementText: {
    fontSize: 14,
    fontFamily: 'CourierPrime',
  },
  noAchievements: {
    textAlign: 'center',
    fontSize: 14,
    fontStyle: 'italic',
    fontFamily: 'CourierPrime',
  },
  insightsList: {
    gap: 12,
  },
  insightText: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'CourierPrime',
  },
  noInsights: {
    textAlign: 'center',
    fontSize: 14,
    fontStyle: 'italic',
    fontFamily: 'CourierPrime',
  },
  recommendationsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
    fontFamily: 'CourierPrime',
  },
  recommendationText: {
    fontSize: 14,
    marginBottom: 8,
    fontFamily: 'CourierPrime',
  },
  // Achievement styles
  nextAchievement: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  achievementEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  nextAchievementInfo: {
    flex: 1,
  },
  nextAchievementTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    fontFamily: 'CourierPrime',
  },
  nextAchievementProgress: {
    fontSize: 12,
    fontFamily: 'CourierPrime',
  },
});
