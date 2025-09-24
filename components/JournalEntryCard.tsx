import { useAudioPlayer } from 'expo-audio';
import { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { JournalEntry } from '@/types/journal';
import { hapticSelection } from '@/utils/haptics';
import { formatDate, formatTime, getMoodOption } from '@/utils/journal';
import { ThemedText } from './ThemedText';
import { IconSymbol } from './ui/IconSymbol';

interface JournalEntryCardProps {
  entry: JournalEntry;
  onPress: () => void;
}

export function JournalEntryCard({ entry, onPress }: JournalEntryCardProps) {
  const audioPlayer = useAudioPlayer();
  const [isPlaying, setIsPlaying] = useState(false);

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const moodOption = getMoodOption(entry.mood);

  const playAudio = async () => {
    if (!entry.audioRecording) return;

    try {
      if (isPlaying) {
        audioPlayer.pause();
        setIsPlaying(false);
      } else {
        audioPlayer.replace(entry.audioRecording.uri);
        audioPlayer.play();
        setIsPlaying(true);
      }
      void hapticSelection();
    } catch (error) {
      console.error('Error playing audio:', error);
      setIsPlaying(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <TouchableOpacity onPress={() => { void hapticSelection(); onPress(); }} style={[styles.container, { backgroundColor: colors.cardBackground, borderColor: colors.border + '40' }]}>
      <View style={styles.header}>
        <View style={[styles.moodContainer, { backgroundColor: colors.tint + '15' }]}>
          <Text style={styles.moodEmoji}>{moodOption.emoji}</Text>
          <ThemedText style={[styles.moodLabel, { color: colors.tint }]}>{moodOption.label}</ThemedText>
        </View>
        <View style={styles.dateContainer}>
          <ThemedText style={styles.date}>{formatDate(entry.date)}</ThemedText>
          <ThemedText style={styles.time}>{formatTime(entry.createdAt)}</ThemedText>
        </View>
      </View>
      
      {entry.title && (
        <ThemedText style={styles.title} numberOfLines={2}>
          {entry.title}
        </ThemedText>
      )}
      
      {entry.content && (
        <ThemedText style={styles.content} numberOfLines={3}>
          {entry.content}
        </ThemedText>
      )}

      {entry.images && entry.images.length > 0 && (
        <View style={styles.imagesContainer}>
          <View style={styles.imageGrid}>
            {entry.images.slice(0, 3).map((image, index) => (
              <View key={image.id} style={styles.imageWrapper}>
                <Image 
                  source={{ uri: image.uri }} 
                  style={styles.cardImage}
                />
                {index === 2 && entry.images!.length > 3 && (
                  <View style={[styles.imageOverlay, { backgroundColor: colors.background + 'CC' }]}>
                    <ThemedText style={styles.imageOverlayText}>
                      +{entry.images!.length - 3}
                    </ThemedText>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      {entry.audioRecording && (
        <TouchableOpacity 
          onPress={playAudio}
          style={[styles.audioContainer, { 
            backgroundColor: colors.tint + '08', 
            borderColor: colors.tint + '25' 
          }]}
        >
          <IconSymbol 
            name={isPlaying ? "pause.fill" : "play.fill"} 
            size={18} 
            color={colors.tint} 
          />
          <ThemedText style={[styles.audioText, { color: colors.tint }]}>
            Voice Recording • {formatDuration(entry.audioRecording.duration)}
          </ThemedText>
        </TouchableOpacity>
      )}
      
      {entry.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {entry.tags.slice(0, 3).map((tag, index) => (
            <View 
              key={index} 
              style={[styles.tag, { 
                backgroundColor: colors.tint + '12', 
                borderColor: colors.tint + '25' 
              }]}
            >
              <ThemedText style={[styles.tagText, { color: colors.tint }]}>#{tag}</ThemedText>
            </View>
          ))}
          {entry.tags.length > 3 && (
            <ThemedText style={[styles.moreText, { color: colors.muted || colors.text }]}>+{entry.tags.length - 3} more</ThemedText>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 0,
    marginVertical: 10,
    borderWidth: 0.5,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  moodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  moodEmoji: {
    fontSize: 22,
    marginRight: 8,
  },
  moodLabel: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
    fontFamily: 'CourierPrime',
  },
  dateContainer: {
    alignItems: 'flex-end',
  },
  date: {
    fontSize: 13,
    opacity: 0.7,
    fontWeight: '500',
    fontFamily: 'CourierPrime',
  },
  time: {
    fontSize: 12,
    opacity: 0.5,
    fontWeight: '400',
    marginTop: 2,
    fontFamily: 'CourierPrime',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: -0.3,
    lineHeight: 26,
    fontFamily: 'CourierPrime',
  },
  content: {
    fontSize: 16,
    lineHeight: 22,
    opacity: 0.85,
    marginBottom: 16,
    fontWeight: '400',
    fontFamily: 'CourierPrime',
  },
  imagesContainer: {
    marginBottom: 16,
  },
  imageGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  imageWrapper: {
    flex: 1,
    position: 'relative',
    borderRadius: 8,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#F0F0F0',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageOverlayText: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'CourierPrime',
  },
  audioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 16,
    gap: 10,
  },
  audioText: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: -0.1,
    fontFamily: 'CourierPrime',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: 4,
  },
  tag: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 6,
    borderWidth: 1.5,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: -0.1,
    fontFamily: 'CourierPrime',
  },
  moreText: {
    fontSize: 12,
    opacity: 0.6,
    fontStyle: 'italic',
    fontWeight: '500',
    fontFamily: 'CourierPrime',
  },
});
