import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Calendar } from 'react-native-calendars';

import { JournalEntryCard } from '@/components/JournalEntryCard';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { JournalStorage } from '@/services/JournalStorage';
import { JournalEntry } from '@/types/journal';
import { hapticSelection } from '@/utils/haptics';
import { getMoodOption } from '@/utils/journal';

export default function CalendarScreen() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedEntries, setSelectedEntries] = useState<JournalEntry[]>([]);
  const [markedDates, setMarkedDates] = useState<{[key: string]: any}>({});
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<JournalEntry[]>([]);
  const [isSearchActive, setIsSearchActive] = useState<boolean>(false);
  
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const loadEntries = useCallback(async () => {
    const allEntries = await JournalStorage.getAllEntries();
    setEntries(allEntries);
    
    // Create marked dates for calendar
    const marked: {[key: string]: any} = {};
    const today = new Date().toISOString().split('T')[0];
    
    allEntries.forEach(entry => {
      const dateKey = new Date(entry.date).toISOString().split('T')[0];
      marked[dateKey] = {
        marked: true,
        dotColor: colors.tint,
      };
    });
    
    // Mark today's date with a circle
    marked[today] = {
      ...marked[today],
      customStyles: {
        container: {
          backgroundColor: colorScheme === 'dark' ? '#FFFFFF' : colors.tint,
          borderRadius: 16,
          elevation: 2,
          shadowColor: colorScheme === 'dark' ? '#FFFFFF' : colors.tint,
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.3,
          shadowRadius: 2,
        },
        text: {
          color: colorScheme === 'dark' ? '#000000' : '#FFFFFF',
          fontWeight: 'bold',
        },
      },
    };
    
    setMarkedDates(marked);
    
    // Set today as default selected date
    setSelectedDate(today);
  }, [colors.tint, colorScheme]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  // Create calendar theme - this will be recreated when colorScheme changes
  const calendarTheme = {
    backgroundColor: colors.background,
    calendarBackground: colors.cardBackground,
    textSectionTitleColor: colors.text,
    selectedDayBackgroundColor: colors.tint,
    selectedDayTextColor: '#ffffff',
    todayTextColor: colors.tint,
    dayTextColor: colors.text,
    textDisabledColor: colors.icon,
    dotColor: colors.tint,
    selectedDotColor: '#ffffff',
    arrowColor: colors.tint,
    disabledArrowColor: colors.icon,
    monthTextColor: colors.text,
    indicatorColor: colors.tint,
    textDayFontFamily: 'CourierPrime',
    textMonthFontFamily: 'CourierPrime',
    textDayHeaderFontFamily: 'CourierPrime',
    textDayFontWeight: '300' as const,
    textMonthFontWeight: 'bold' as const,
    textDayHeaderFontWeight: '300' as const,
    textDayFontSize: 16,
    textMonthFontSize: 16,
    textDayHeaderFontSize: 13
  };

  // Refresh entries when screen comes into focus (e.g., returning from new entry screen)
  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [loadEntries])
  );

  useEffect(() => {
    if (selectedDate) {
      const entriesForDate = entries.filter(entry => {
        const entryDate = new Date(entry.date).toISOString().split('T')[0];
        return entryDate === selectedDate;
      });
      setSelectedEntries(entriesForDate);
    }
  }, [selectedDate, entries]);

  const onDayPress = (day: any) => {
    void hapticSelection();
    const newMarkedDates = { ...markedDates };
    const today = new Date().toISOString().split('T')[0];
    
    // Remove previous selection
    Object.keys(newMarkedDates).forEach(key => {
      if (newMarkedDates[key].selected) {
        delete newMarkedDates[key].selected;
        delete newMarkedDates[key].selectedColor;
      }
    });
    
    // Add new selection
    newMarkedDates[day.dateString] = {
      ...newMarkedDates[day.dateString],
      selected: true,
      selectedColor: colors.tint,
    };
    
    // Ensure today's circle is preserved
    if (newMarkedDates[today] && !newMarkedDates[today].customStyles) {
      newMarkedDates[today] = {
        ...newMarkedDates[today],
        customStyles: {
          container: {
            backgroundColor: colorScheme === 'dark' ? '#FFFFFF' : colors.tint,
            borderRadius: 16,
            elevation: 2,
            shadowColor: colorScheme === 'dark' ? '#FFFFFF' : colors.tint,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.3,
            shadowRadius: 2,
          },
          text: {
            color: colorScheme === 'dark' ? '#000000' : '#FFFFFF',
            fontWeight: 'bold',
          },
        },
      };
    }
    
    setMarkedDates(newMarkedDates);
    setSelectedDate(day.dateString);
  };

  const handleEntryPress = (entry: JournalEntry) => {
    router.push(`/entry/${entry.id}`);
  };

  // Search functionality
  const searchEntries = useCallback((query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setIsSearchActive(false);
      return;
    }

    setIsSearchActive(true);
    const lowercaseQuery = query.toLowerCase();
    
    const results = entries.filter(entry => {
      // Search in title
      if (entry.title.toLowerCase().includes(lowercaseQuery)) {
        return true;
      }
      
      // Search in content
      if (entry.content.toLowerCase().includes(lowercaseQuery)) {
        return true;
      }
      
      // Search in tags
      if (entry.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))) {
        return true;
      }
      
      // Search in mood emoji and label
      const moodOption = getMoodOption(entry.mood);
      if (moodOption.emoji.includes(query) || 
          moodOption.label.toLowerCase().includes(lowercaseQuery) ||
          moodOption.value.toLowerCase().includes(lowercaseQuery)) {
        return true;
      }
      
      return false;
    });
    
    // Sort results by date (most recent first)
    const sortedResults = results.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    setSearchResults(sortedResults);
  }, [entries]);

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setIsSearchActive(false);
  };


  return (
    <ThemedView style={styles.container}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      <View style={styles.header}>
        <ThemedText style={styles.title}>Calendar</ThemedText>
        <ThemedText style={styles.subtitle}>Track your journaling journey</ThemedText>
        
        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.icon} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search journals, tags, moods..."
            placeholderTextColor={colors.icon}
            value={searchQuery}
            onChangeText={(text) => {
              setSearchQuery(text);
              searchEntries(text);
            }}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <IconSymbol name="xmark.circle.fill" size={20} color={colors.icon} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {!isSearchActive && (
        <Calendar
          key={colorScheme} // Force re-render when theme changes
          onDayPress={onDayPress}
          markedDates={markedDates}
          markingType={'custom'}
          theme={calendarTheme}
          style={[styles.calendar, { backgroundColor: colors.cardBackground }]}
        />
      )}

      <ScrollView style={styles.entriesSection} showsVerticalScrollIndicator={false}>
        {isSearchActive ? (
          // Search Results
          <>
            {searchResults.length > 0 ? (
              <>
                <View style={styles.searchHeader}>
                  <ThemedText style={styles.searchResultsText}>
                    Found {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for "{searchQuery}"
                  </ThemedText>
                </View>
                {searchResults.map((entry) => (
                  <JournalEntryCard
                    key={entry.id}
                    entry={entry}
                    onPress={() => handleEntryPress(entry)}
                  />
                ))}
              </>
            ) : (
              <View style={styles.noEntriesContainer}>
                <IconSymbol name="magnifyingglass" size={48} color={colors.icon} />
                <ThemedText style={styles.noEntriesText}>No results found</ThemedText>
                <ThemedText style={styles.noEntriesSubtext}>
                  Try searching for different keywords, tags, or moods
                </ThemedText>
              </View>
            )}
          </>
        ) : (
          // Calendar Day Entries
          <>
            {selectedEntries.length > 0 ? (
              <>
                {selectedEntries.map((entry) => (
                  <JournalEntryCard
                    key={entry.id}
                    entry={entry}
                    onPress={() => handleEntryPress(entry)}
                  />
                ))}
              </>
            ) : (
              <View style={styles.noEntriesContainer}>
                <IconSymbol name="book.closed" size={48} color={colors.icon} />
                <ThemedText style={styles.noEntriesText}>No entries for this day</ThemedText>
                <ThemedText style={styles.noEntriesSubtext}>
                  {selectedDate === new Date().toISOString().split('T')[0] 
                    ? "Why not write your first entry for today?"
                    : "Select a day with a dot to see your entries."}
                </ThemedText>
              </View>
            )}
          </>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'CourierPrime',
  },
  clearButton: {
    marginLeft: 8,
  },
  searchHeader: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  searchResultsText: {
    fontSize: 16,
    fontWeight: '500',
    opacity: 0.8,
    fontFamily: 'CourierPrime',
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
  calendar: {
    marginHorizontal: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  entriesSection: {
    flex: 1,
    marginTop: 20,
    paddingHorizontal: 20,
  },
  noEntriesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 40,
  },
  noEntriesText: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 8,
    fontFamily: 'CourierPrime',
  },
  noEntriesSubtext: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'center',
    fontFamily: 'CourierPrime',
  },
});
