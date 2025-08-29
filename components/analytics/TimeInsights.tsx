import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { TimeAnalytics } from '@/services/AnalyticsService';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BarChart, ProgressRing } from './Charts';

interface HeatmapCellProps {
  value: number;
  maxValue: number;
  color: string;
}

const HeatmapCell: React.FC<HeatmapCellProps> = ({ value, maxValue, color }) => {
  const intensity = maxValue > 0 ? value / maxValue : 0;
  const opacity = Math.max(0.1, intensity);
  
  return (
    <View style={[
      styles.heatmapCell,
      { backgroundColor: color, opacity }
    ]}>
      <Text style={styles.heatmapText}>{value || ''}</Text>
    </View>
  );
};

interface TimeHeatmapProps {
  timeAnalytics: TimeAnalytics;
}

export const TimeHeatmap: React.FC<TimeHeatmapProps> = ({ timeAnalytics }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const hours = Array.from({ length: 24 }, (_, i) => i);
  
  // Check if there's any data
  const hasData = timeAnalytics.writingByHour.length > 0 || timeAnalytics.writingByDayOfWeek.length > 0;
  
  if (!hasData) {
    return (
      <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Writing Activity Heatmap</Text>
        <Text style={[styles.noDataText, { color: colors.muted }]}>
          Write entries at different times to see your activity patterns
        </Text>
      </View>
    );
  }
  
  // Create a matrix of writing activity by day and hour
  const activityMatrix = days.map(day => {
    const dayData = timeAnalytics.writingByDayOfWeek.find(d => 
      d.day.toLowerCase().startsWith(day.toLowerCase())
    );
    return hours.map(hour => {
      const hourData = timeAnalytics.writingByHour.find(h => h.hour === hour);
      // Combine day and hour data for intensity
      return (dayData?.count || 0) + (hourData?.count || 0);
    });
  });

  const maxActivity = Math.max(...activityMatrix.flat());

  return (
    <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
      <Text style={[styles.cardTitle, { color: colors.text }]}>Writing Activity Heatmap</Text>
      
      {/* Hour labels */}
      <View style={styles.hourLabels}>
        <View style={styles.dayLabelSpace} />
        {[0, 6, 12, 18].map(hour => (
          <Text key={hour} style={[styles.hourLabel, { color: colors.muted }]}>
            {hour}:00
          </Text>
        ))}
      </View>

      {/* Heatmap grid */}
      {days.map((day, dayIndex) => (
        <View key={day} style={styles.heatmapRow}>
          <Text style={[styles.dayLabel, { color: colors.text }]}>{day}</Text>
          {activityMatrix[dayIndex].map((activity, hourIndex) => (
            <HeatmapCell 
              key={`${day}-${hourIndex}`}
              value={activity}
              maxValue={maxActivity}
              color={colors.tint}
            />
          ))}
        </View>
      ))}
      
      <Text style={[styles.heatmapNote, { color: colors.muted }]}>
        Darker cells indicate more writing activity
      </Text>
    </View>
  );
};

interface SeasonalAnalysisProps {
  entries: any[]; // JournalEntry[]
}

export const SeasonalAnalysis: React.FC<SeasonalAnalysisProps> = ({ entries }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Calculate seasonal patterns
  const seasons = {
    Spring: { months: [2, 3, 4], entries: 0, totalMood: 0, avgMood: 0 },
    Summer: { months: [5, 6, 7], entries: 0, totalMood: 0, avgMood: 0 },
    Fall: { months: [8, 9, 10], entries: 0, totalMood: 0, avgMood: 0 },
    Winter: { months: [11, 0, 1], entries: 0, totalMood: 0, avgMood: 0 },
  };

  const moodValues = {
    excited: 5,
    happy: 4,
    content: 3,
    neutral: 2,
    sad: 1,
    anxious: 1,
    angry: 1,
    frustrated: 1
  };

  entries.forEach(entry => {
    const month = new Date(entry.date).getMonth();
    const moodValue = moodValues[entry.mood as keyof typeof moodValues] || 2;
    
    Object.entries(seasons).forEach(([seasonName, season]) => {
      if (season.months.includes(month)) {
        season.entries++;
        season.totalMood += moodValue;
      }
    });
  });

  // Calculate averages
  Object.values(seasons).forEach(season => {
    season.avgMood = season.entries > 0 ? season.totalMood / season.entries : 0;
  });

  const seasonalData = Object.entries(seasons).map(([name, data]) => ({
    label: name,
    value: Math.round(data.avgMood * 20), // Scale to 0-100
    color: colors.tint,
    entries: data.entries,
  }));

  if (entries.length === 0) {
    return (
      <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Seasonal Patterns</Text>
        <Text style={[styles.noDataText, { color: colors.muted }]}>
          Write entries across different seasons to see patterns
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
      <Text style={[styles.cardTitle, { color: colors.text }]}>Seasonal Mood Patterns</Text>
      
      <BarChart
        data={seasonalData}
        height={120}
        maxValue={100}
        showValues={false}
      />

      <View style={styles.seasonalStats}>
        {seasonalData.map(season => (
          <View key={season.label} style={styles.seasonStat}>
            <Text style={[styles.seasonLabel, { color: colors.text }]}>
              {season.label}
            </Text>
            <Text style={[styles.seasonEntries, { color: colors.muted }]}>
              {season.entries} entries
            </Text>
            <Text style={[styles.seasonMood, { color: colors.tint }]}>
              {season.value}% positive
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

interface ProductivityInsightsProps {
  timeAnalytics: TimeAnalytics;
  entries: any[];
}

export const ProductivityInsights: React.FC<ProductivityInsightsProps> = ({ 
  timeAnalytics, 
  entries 
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Early return for empty state
  if (entries.length === 0) {
    return (
      <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Productivity Insights</Text>
        <Text style={[styles.noDataText, { color: colors.muted }]}>
          Write more entries to discover your most productive writing times
        </Text>
      </View>
    );
  }

  // Calculate productivity metrics
  const totalWords = entries.reduce((sum, entry) => {
    return sum + (entry.content?.split(' ').length || 0);
  }, 0);

  const avgWordsPerHour = timeAnalytics.writingByHour.map(hourData => {
    const entriesInHour = entries.filter(entry => {
      const entryHour = new Date(entry.createdAt || entry.date).getHours();
      return entryHour === hourData.hour;
    });
    
    const totalWordsInHour = entriesInHour.reduce((sum, entry) => {
      return sum + (entry.content?.split(' ').length || 0);
    }, 0);

    return {
      hour: hourData.hour,
      avgWords: entriesInHour.length > 0 ? Math.round(totalWordsInHour / entriesInHour.length) : 0,
      count: entriesInHour.length,
    };
  }).filter(h => h.count > 0);

  const mostProductiveHour = avgWordsPerHour.reduce((max, hour) => 
    hour.avgWords > max.avgWords ? hour : max, 
    { hour: 0, avgWords: 0, count: 0 }
  );

  // Peak productivity times
  const productivityPeaks = avgWordsPerHour
    .sort((a, b) => b.avgWords - a.avgWords)
    .slice(0, 3)
    .map(peak => ({
      label: `${peak.hour}:00`,
      value: peak.avgWords,
      color: colors.tint,
    }));

  return (
    <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
      <Text style={[styles.cardTitle, { color: colors.text }]}>Productivity Insights</Text>

      <View style={styles.productivityStats}>
        <View style={styles.productivityStat}>
          <ProgressRing
            progress={(mostProductiveHour.avgWords / 500) * 100} // Assuming 500 words as max
            size={60}
            color="#22C55E"
            backgroundColor={colors.border}
          >
            <Text style={[styles.productivityNumber, { color: colors.text }]}>
              {mostProductiveHour.avgWords}
            </Text>
          </ProgressRing>
          <Text style={[styles.productivityLabel, { color: colors.text }]}>
            Peak Words/Entry
          </Text>
          <Text style={[styles.productivityTime, { color: colors.muted }]}>
            at {mostProductiveHour.hour}:00
          </Text>
        </View>

        <View style={styles.productivityStat}>
          <ProgressRing
            progress={(totalWords / 50000) * 100} // Progress toward 50K words
            size={60}
            color="#8B5CF6"
            backgroundColor={colors.border}
          >
            <Text style={[styles.productivityNumber, { color: colors.text }]}>
              {Math.round(totalWords / 1000)}K
            </Text>
          </ProgressRing>
          <Text style={[styles.productivityLabel, { color: colors.text }]}>
            Total Words
          </Text>
          <Text style={[styles.productivityTime, { color: colors.muted }]}>
            across all entries
          </Text>
        </View>
      </View>

      {productivityPeaks.length > 0 && (
        <>
          <Text style={[styles.chartTitle, { color: colors.text }]}>
            Most Productive Hours
          </Text>
          <BarChart
            data={productivityPeaks}
            height={100}
            showValues={true}
          />
        </>
      )}

      <View style={styles.insights}>
        {mostProductiveHour.avgWords > 0 && (
          <Text style={[styles.insightText, { color: colors.text }]}>
            💡 You write most productively at {mostProductiveHour.hour}:00 
            ({mostProductiveHour.avgWords} words per entry on average)
          </Text>
        )}
        
        {timeAnalytics.mostActiveWritingDay && (
          <Text style={[styles.insightText, { color: colors.text }]}>
            📅 {timeAnalytics.mostActiveWritingDay}s are your most consistent writing days
          </Text>
        )}
        
        {mostProductiveHour.avgWords === 0 && !timeAnalytics.mostActiveWritingDay && (
          <Text style={[styles.insightText, { color: colors.muted }]}>
            Write more entries to discover productivity patterns
          </Text>
        )}
      </View>
    </View>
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
  // Heatmap styles
  hourLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayLabelSpace: {
    width: 30,
  },
  hourLabel: {
    fontSize: 10,
    flex: 1,
    textAlign: 'center',
    fontFamily: 'CourierPrime',
  },
  heatmapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  dayLabel: {
    fontSize: 11,
    width: 30,
    fontFamily: 'CourierPrime',
  },
  heatmapCell: {
    width: 12,
    height: 12,
    marginHorizontal: 1,
    borderRadius: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heatmapText: {
    fontSize: 6,
    color: 'white',
    fontWeight: 'bold',
  },
  heatmapNote: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
    fontFamily: 'CourierPrime',
  },
  // Seasonal styles
  seasonalStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
  },
  seasonStat: {
    alignItems: 'center',
    flex: 1,
  },
  seasonLabel: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'CourierPrime',
  },
  seasonEntries: {
    fontSize: 10,
    marginTop: 2,
    fontFamily: 'CourierPrime',
  },
  seasonMood: {
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 2,
    fontFamily: 'CourierPrime',
  },
  // Productivity styles
  productivityStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  productivityStat: {
    alignItems: 'center',
    flex: 1,
  },
  productivityNumber: {
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'CourierPrime',
  },
  productivityLabel: {
    fontSize: 11,
    marginTop: 8,
    textAlign: 'center',
    fontFamily: 'CourierPrime',
  },
  productivityTime: {
    fontSize: 10,
    marginTop: 2,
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
  insights: {
    marginTop: 15,
    gap: 8,
  },
  insightText: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'CourierPrime',
  },
  noDataText: {
    textAlign: 'center',
    fontSize: 14,
    fontStyle: 'italic',
    fontFamily: 'CourierPrime',
  },
});
