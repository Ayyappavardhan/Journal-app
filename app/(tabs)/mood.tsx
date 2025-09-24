import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { JournalStorage } from '@/services/JournalStorage';
import { JournalEntry } from '@/types/journal';
import { MOOD_OPTIONS, getMoodOption } from '@/utils/journal';

export default function MoodScreen() {
  const [moodStats, setMoodStats] = useState<{[key: string]: number}>({});
  const [recentMoods, setRecentMoods] = useState<JournalEntry[]>([]);
  
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    loadMoodData();
  }, []);

  // Refresh mood data when screen comes into focus (e.g., returning from new entry screen)
  useFocusEffect(
    useCallback(() => {
      loadMoodData();
    }, [])
  );

  const loadMoodData = async () => {
    const allEntries = await JournalStorage.getAllEntries();
    
    // Calculate mood statistics
    const stats: {[key: string]: number} = {};
    allEntries.forEach(entry => {
      stats[entry.mood] = (stats[entry.mood] || 0) + 1;
    });
    setMoodStats(stats);
    
    // Get recent moods (last 7 entries)
    const sortedEntries = allEntries
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 7);
    setRecentMoods(sortedEntries);
  };

  const getTotalEntries = () => {
    return Object.values(moodStats).reduce((sum, count) => sum + count, 0);
  };

  const getMoodPercentage = (mood: string) => {
    const total = getTotalEntries();
    if (total === 0) return 0;
    return Math.round(((moodStats[mood] || 0) / total) * 100);
  };

  const getMostCommonMood = () => {
    let maxCount = 0;
    let commonMood = 'neutral';
    
    Object.entries(moodStats).forEach(([mood, count]) => {
      if (count > maxCount) {
        maxCount = count;
        commonMood = mood;
      }
    });
    
    return commonMood;
  };


  return (
    <ThemedView style={styles.container}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      <View style={styles.header}>
        <ThemedText style={styles.title}>Mood Tracker</ThemedText>
        <ThemedText style={styles.subtitle}>How have you been feeling?</ThemedText>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Overall Statistics */}
        <View style={[styles.section, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <ThemedText style={styles.sectionTitle}>Overall Statistics</ThemedText>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <ThemedText style={styles.statNumber}>{getTotalEntries()}</ThemedText>
              <ThemedText style={styles.statLabel}>Total Entries</ThemedText>
            </View>
            <View style={styles.statItem}>
              <ThemedText style={styles.statEmoji}>{getMoodOption(getMostCommonMood()).emoji}</ThemedText>
              <ThemedText style={styles.statLabel}>Most Common</ThemedText>
            </View>
          </View>
        </View>

        {/* Mood Breakdown */}
        <View style={[styles.section, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <ThemedText style={styles.sectionTitle}>Mood Breakdown</ThemedText>
          {MOOD_OPTIONS.map((moodOption) => {
            const count = moodStats[moodOption.value] || 0;
            const percentage = getMoodPercentage(moodOption.value);
            
            return (
              <View key={moodOption.value} style={styles.moodItem}>
                <View style={styles.moodInfo}>
                  <Text style={styles.moodEmoji}>{moodOption.emoji}</Text>
                  <View style={styles.moodDetails}>
                    <ThemedText style={styles.moodLabel}>{moodOption.label}</ThemedText>
                    <ThemedText style={styles.moodCount}>{count} entries</ThemedText>
                  </View>
                </View>
                <View style={styles.moodBar}>
                  <View 
                    style={[
                      styles.moodBarFill, 
                      { 
                        width: `${percentage}%`, 
                        backgroundColor: moodOption.color 
                      }
                    ]} 
                  />
                </View>
                <ThemedText style={styles.moodPercentage}>{percentage}%</ThemedText>
              </View>
            );
          })}
        </View>

        {/* Recent Moods */}
        <View style={[styles.section, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <ThemedText style={styles.sectionTitle}>Recent Mood Trend</ThemedText>
          {recentMoods.length > 0 ? (
            <View style={styles.moodTrend}>
              {recentMoods.map((entry, index) => {
                const moodOption = getMoodOption(entry.mood);
                return (
                  <View key={entry.id} style={styles.trendItem}>
                    <Text style={styles.trendEmoji}>{moodOption.emoji}</Text>
                    <ThemedText style={styles.trendDate}>
                      {new Date(entry.date).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </ThemedText>
                  </View>
                );
              })}
            </View>
          ) : (
            <ThemedText style={styles.noDataText}>No mood data available yet</ThemedText>
          )}
        </View>

        {/* Mood Insights */}
        {getTotalEntries() > 0 && (
          <View style={[styles.section, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <ThemedText style={styles.sectionTitle}>Insights</ThemedText>
            <View style={styles.insights}>
              <ThemedText style={styles.insightText}>
                🎯 Your most common mood is {getMoodOption(getMostCommonMood()).label.toLowerCase()}
              </ThemedText>
              {getTotalEntries() >= 7 && (
                <ThemedText style={styles.insightText}>
                  📊 You&apos;ve been consistently journaling - great job!
                </ThemedText>
              )}
              {moodStats.happy && getMoodPercentage('happy') > 50 && (
                <ThemedText style={styles.insightText}>
                  ✨ You seem to be in a positive headspace most of the time!
                </ThemedText>
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 36,
    fontFamily: 'CourierPrime',
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
    marginTop: 4,
    lineHeight: 22,
    fontFamily: 'CourierPrime',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    fontFamily: 'CourierPrime',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 40,
    textAlign: 'center',
    fontFamily: 'CourierPrime',
  },
  statEmoji: {
    fontSize: 32,
    lineHeight: 40,
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
    fontFamily: 'CourierPrime',
  },
  moodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  moodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  moodEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  moodDetails: {
    flex: 1,
  },
  moodLabel: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'CourierPrime',
  },
  moodCount: {
    fontSize: 12,
    opacity: 0.7,
    fontFamily: 'CourierPrime',
  },
  moodBar: {
    width: 80,
    height: 8,
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
    borderRadius: 4,
    marginHorizontal: 12,
  },
  moodBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  moodPercentage: {
    fontSize: 14,
    fontWeight: '500',
    width: 35,
    textAlign: 'right',
    fontFamily: 'CourierPrime',
  },
  moodTrend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  trendItem: {
    alignItems: 'center',
  },
  trendEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  trendDate: {
    fontSize: 11,
    opacity: 0.7,
    fontFamily: 'CourierPrime',
  },
  noDataText: {
    textAlign: 'center',
    opacity: 0.7,
    fontStyle: 'italic',
    fontFamily: 'CourierPrime',
  },
  insights: {
    gap: 12,
  },
  insightText: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
    fontFamily: 'CourierPrime',
  },
});
