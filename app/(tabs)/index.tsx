import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';

import { DevMenu } from '@/components/DevMenu';
import { JournalEntryCard } from '@/components/JournalEntryCard';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { JournalStorage } from '@/services/JournalStorage';
import { JournalEntry } from '@/types/journal';
import { hapticImpactLight, hapticSelection } from '@/utils/haptics';
import { Ionicons } from '@expo/vector-icons';

export default function JournalScreen() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todaysEntries, setTodaysEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Get today's date in YYYY-MM-DD format
  const getTodayDateString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Load today's entries
  const loadTodaysEntries = useCallback(async () => {
    try {
      setLoading(true);
      
      let allEntries = await JournalStorage.getAllEntries();
      
      // Clean up sample data if it exists (one-time cleanup)
      if (allEntries.some(entry => entry.id.startsWith('sample-'))) {
        await JournalStorage.deleteSampleEntries();
        allEntries = await JournalStorage.getAllEntries();
      }
      
      const todayStr = getTodayDateString();
      
      // Filter entries for today only
      const todaysEntries = allEntries.filter(entry => {
        const entryDate = new Date(entry.date).toISOString().split('T')[0];
        return entryDate === todayStr;
      });
      
      // Sort by creation time, most recent first
      todaysEntries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      setTodaysEntries(todaysEntries);
    } catch (error) {
      console.error('Error loading today\'s entries:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Update time every minute and check if date has changed
  useEffect(() => {
    const timer = setInterval(() => {
      const newTime = new Date();
      const oldDateStr = currentTime.toISOString().split('T')[0];
      const newDateStr = newTime.toISOString().split('T')[0];
      
      setCurrentTime(newTime);
      
      // If date changed, reload today's entries
      if (oldDateStr !== newDateStr) {
        loadTodaysEntries();
      }
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, [currentTime, loadTodaysEntries]);

  // Load entries when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadTodaysEntries();
    }, [loadTodaysEntries])
  );

  const handleAddEntry = () => {
    void hapticImpactLight();
    router.push('/entry/new');
  };

  const handleViewCalendar = () => {
    void hapticSelection();
    router.push('/calendar');
  };

  const handleEntryPress = (entry: JournalEntry) => {
    router.push(`/entry/${entry.id}`);
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconContainer}>
        <View style={[styles.emptyIconBackground, { backgroundColor: (colors.subtle || colors.tint + '15') }]}>
          <IconSymbol name="book.closed" size={48} color={colors.tint} />
        </View>
      </View>
      
      <ThemedText style={styles.emptyTitle}>No entries for today</ThemedText>
      <ThemedText style={styles.emptySubtitle}>
        Start your day by capturing your thoughts and experiences. Tap the + button to create your first entry.
      </ThemedText>
    </View>
  );

  const renderEntry = ({ item }: { item: JournalEntry }) => (
    <JournalEntryCard 
      entry={item} 
      onPress={() => handleEntryPress(item)} 
    />
  );

  return (
    <ThemedView style={styles.container}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.subtle || colors.background }]}>
        <View style={styles.greetingContainer}>
          <ThemedText style={styles.greeting}>Good {getTimeOfDay(currentTime)}!</ThemedText>
          <ThemedText style={styles.subtitle}>Today&apos;s Journal Entries</ThemedText>
          <ThemedText style={styles.timeText}>
            {currentTime.toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </ThemedText>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <IconSymbol name="clock" size={48} color={colors.tint} />
            <ThemedText style={styles.loadingText}>Loading entries...</ThemedText>
          </View>
        ) : todaysEntries.length > 0 ? (
          <>
            <FlatList
              data={todaysEntries}
              renderItem={renderEntry}
              keyExtractor={(item) => item.id}
              style={styles.entriesList}
              contentContainerStyle={styles.entriesContent}
              showsVerticalScrollIndicator={false}
            />
            
            <TouchableOpacity
              onPress={handleViewCalendar}
              style={[styles.secondaryButton, { borderColor: colors.tint }]}
            >
              <IconSymbol name="calendar" size={24} color={colors.tint} />
              <ThemedText style={[styles.secondaryButtonText, { color: colors.tint }]}>
                View Past Entries
              </ThemedText>
            </TouchableOpacity>
          </>
        ) : (
          renderEmptyState()
        )}
      </View>

      {/* Floating Action Button */}
      <TouchableOpacity
        onPress={handleAddEntry}
        style={[
          styles.fab, 
          { 
            backgroundColor: colorScheme === 'dark' ? '#FFFFFF' : colors.tint,
            shadowColor: colorScheme === 'dark' ? '#FFFFFF' : colors.tint,
          }
        ]}
        activeOpacity={0.7}
        accessibilityLabel="Add new journal entry"
        accessibilityHint="Creates a new journal entry for today"
      >
        <Ionicons 
          name="add" 
          size={28} 
          color={colorScheme === 'dark' ? '#000000' : '#FFFFFF'} 
        />
      </TouchableOpacity>

      {/* Dev Menu - only visible in development */}
      <DevMenu visible={__DEV__} />
    </ThemedView>
  );
}

function getTimeOfDay(currentTime: Date = new Date()): string {
  const hour = currentTime.getHours();
  if (hour >= 5 && hour < 12) return 'Morning';
  if (hour >= 12 && hour < 17) return 'Afternoon';
  if (hour >= 17 && hour < 22) return 'Evening';
  return 'Night';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 32,
    alignItems: 'center',
  },
  greetingContainer: {
    alignItems: 'center',
  },
  greeting: {
    fontSize: 34,
    fontWeight: '700',
    lineHeight: 42,
    textAlign: 'center',
    letterSpacing: -0.5,
    fontFamily: 'CourierPrime',
  },
  subtitle: {
    fontSize: 17,
    opacity: 0.7,
    marginTop: 8,
    lineHeight: 24,
    textAlign: 'center',
    fontWeight: '500',
    fontFamily: 'CourierPrime',
  },
  timeText: {
    fontSize: 15,
    opacity: 0.6,
    marginTop: 16,
    textAlign: 'center',
    fontWeight: '400',
    fontFamily: 'CourierPrime',
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  loadingText: {
    fontSize: 17,
    opacity: 0.7,
    fontWeight: '500',
    fontFamily: 'CourierPrime',
  },
  entriesList: {
    flex: 1,
  },
  entriesContent: {
    paddingBottom: 100, // Space for FAB
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 120, // Space for FAB
    paddingHorizontal: 20,
    minHeight: 400, // Ensure minimum height for proper centering
  },
  emptyIconContainer: {
    marginBottom: 24,
    alignItems: 'center',
  },
  emptyIconBackground: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.3,
    marginTop: 8,
    fontFamily: 'CourierPrime',
  },
  emptySubtitle: {
    fontSize: 16,
    opacity: 0.7,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    maxWidth: 280,
    fontWeight: '400',
    paddingHorizontal: 16,
    fontFamily: 'CourierPrime',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 10,
    marginBottom: 20,
    marginTop: 16,
    backgroundColor: 'transparent',
  },
  secondaryButtonText: {
    fontSize: 17,
    fontWeight: '600',
    fontFamily: 'CourierPrime',
  },
  fab: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    bottom: 90, // Above tab bar
    right: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 12,
  },
});
