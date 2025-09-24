import { useAudioPlayer } from 'expo-audio';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { ImagePickerComponent } from '@/components/ImagePicker';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
// import VoiceRecorder from '@/components/VoiceRecorder';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { JournalStorage } from '@/services/JournalStorage';
import { AudioRecording, ImageAttachment, JournalEntry } from '@/types/journal';
import { hapticImpactLight, hapticSelection, hapticSuccess, hapticWarning } from '@/utils/haptics';
import { MOOD_OPTIONS, formatDate, formatTime } from '@/utils/journal';

export default function EntryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<'happy' | 'sad' | 'neutral' | 'excited' | 'anxious'>('neutral');
  const [tags, setTags] = useState('');
  const [images, setImages] = useState<ImageAttachment[]>([]);
  const [audioRecording, setAudioRecording] = useState<AudioRecording | undefined>(undefined);
  const [isPlaying, setIsPlaying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const audioPlayer = useAudioPlayer();

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    const loadEntry = async () => {
      if (!id) return;
      
      setLoading(true);
      
      const loadedEntry = await JournalStorage.getEntry(id);
      
      if (loadedEntry) {
        setEntry(loadedEntry);
        setTitle(loadedEntry.title);
        setContent(loadedEntry.content);
        setSelectedMood(loadedEntry.mood);
        setTags(loadedEntry.tags.join(', '));
        setImages(loadedEntry.images || []);
        setAudioRecording(loadedEntry.audioRecording);
      } else {
        Alert.alert('Error', 'Entry not found', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      }
      
      setLoading(false);
    };
    
    loadEntry();
  }, [id]);

  const playAudio = async (uri: string) => {
    try {
      if (isPlaying) {
        audioPlayer.pause();
        setIsPlaying(false);
        return;
      }

      audioPlayer.replace(uri);
      audioPlayer.play();
      setIsPlaying(true);
      void hapticSelection();

    } catch (error) {
      console.error('Error playing audio:', error);
      setIsPlaying(false);
    }
  };

  const handleSave = async () => {
    void hapticImpactLight();
    if (!entry || (!content.trim() && !audioRecording)) {
      Alert.alert('Error', 'Please write something or add a voice recording to your journal entry');
      return;
    }

    setSaving(true);

    try {
      const updatedEntry: JournalEntry = {
        ...entry,
        title: title.trim(),
        content: content.trim(),
        mood: selectedMood,
        tags: tags
          .split(',')
          .map(tag => tag.trim())
          .filter(tag => tag.length > 0),
        images: images.length > 0 ? images : undefined,
        updatedAt: new Date().toISOString(),
        audioRecording: audioRecording,
      };

      await JournalStorage.saveEntry(updatedEntry);
      setEntry(updatedEntry);
      setEditing(false);
      
      Alert.alert('Success', 'Your journal entry has been updated!');
      void hapticSuccess();
    } catch (error) {
      console.error('Error updating entry:', error);
      Alert.alert('Error', 'Failed to update your journal entry');
      void hapticWarning();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    void hapticWarning();
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this journal entry? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            if (entry) {
              await JournalStorage.deleteEntry(entry.id);
              router.back();
            }
          }
        }
      ]
    );
  };

  const handleCancelEdit = () => {
    if (entry) {
      setTitle(entry.title);
      setContent(entry.content);
      setSelectedMood(entry.mood);
      setTags(entry.tags.join(', '));
      setImages(entry.images || []);
      setAudioRecording(entry.audioRecording);
    }
    setEditing(false);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ThemedText>Loading...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  if (!entry) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ThemedText>Entry not found</ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
            <IconSymbol name="chevron.left" size={24} color={colors.text} />
          </TouchableOpacity>
          
          <ThemedText style={styles.headerTitle}>
            {editing ? 'Edit Entry' : 'Journal Entry'}
          </ThemedText>
          
          <View style={styles.headerActions}>
            {editing ? (
              <>
                <TouchableOpacity onPress={handleCancelEdit} style={styles.headerButton}>
                  <IconSymbol name="xmark" size={20} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={handleSave} 
                  style={[styles.saveButton, { backgroundColor: colors.tint }]}
                  disabled={saving}
                >
                  <ThemedText style={[
                    styles.saveButtonText,
                    { color: colorScheme === 'dark' ? '#000000' : '#FFFFFF' }
                  ]}>
                    {saving ? 'Saving...' : 'Save'}
                  </ThemedText>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity onPress={() => setEditing(true)} style={styles.headerButton}>
                  <IconSymbol name="pencil" size={20} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleDelete} style={styles.headerButton}>
                  <IconSymbol name="trash" size={20} color="#FF6B6B" />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Date and Mood */}
          <View style={styles.metaContainer}>
            <View style={styles.dateSection}>
              <ThemedText style={styles.dateText}>{formatDate(entry.date)}</ThemedText>
              <ThemedText style={styles.timeText}>{formatTime(entry.createdAt)}</ThemedText>
            </View>
            
            {editing ? (
              <View style={styles.moodEditContainer}>
                <ThemedText style={styles.inputLabel}>Mood</ThemedText>
                <View style={styles.moodContainer}>
                  {MOOD_OPTIONS.map((mood) => (
                    <TouchableOpacity
                      key={mood.value}
                      onPress={() => setSelectedMood(mood.value)}
                      style={[
                        styles.moodOption,
                        {
                          backgroundColor: selectedMood === mood.value 
                            ? colors.tint + '20' 
                            : colors.cardBackground,
                          borderColor: selectedMood === mood.value 
                            ? colors.tint 
                            : colors.border,
                        }
                      ]}
                    >
                      <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                      <ThemedText style={[
                        styles.moodLabel,
                        { color: selectedMood === mood.value ? colors.tint : colors.text }
                      ]}>
                        {mood.label}
                      </ThemedText>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : (
              <View style={styles.moodDisplay}>
                {MOOD_OPTIONS.map((mood) => {
                  if (mood.value === entry.mood) {
                    return (
                      <View key={mood.value} style={styles.currentMood}>
                        <Text style={styles.currentMoodEmoji}>{mood.emoji}</Text>
                        <ThemedText style={styles.currentMoodLabel}>{mood.label}</ThemedText>
                      </View>
                    );
                  }
                  return null;
                })}
              </View>
            )}
          </View>

          {/* Title */}
          {editing ? (
            <View style={styles.inputSection}>
              <ThemedText style={styles.inputLabel}>Title (Optional)</ThemedText>
              <TextInput
                style={[styles.titleInput, { 
                  color: colors.text, 
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.border 
                }]}
                value={title}
                onChangeText={setTitle}
                placeholder="Give your entry a title..."
                placeholderTextColor={colors.placeholder}
                maxLength={100}
              />
            </View>
          ) : (
            entry.title && (
              <View style={styles.titleContainer}>
                <ThemedText style={styles.entryTitle}>{entry.title}</ThemedText>
              </View>
            )
          )}

          {/* Content */}
          {editing ? (
            <View style={styles.inputSection}>
              <ThemedText style={styles.inputLabel}>Content</ThemedText>
              <TextInput
                style={[styles.contentInput, { 
                  color: colors.text, 
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.border 
                }]}
                value={content}
                onChangeText={setContent}
                placeholder="Write your thoughts here..."
                placeholderTextColor={colors.placeholder}
                multiline
                textAlignVertical="top"
              />
            </View>
          ) : (
            entry.content && (
              <View style={styles.contentContainer}>
                <ThemedText style={styles.entryContent}>{entry.content}</ThemedText>
              </View>
            )
          )}

          {/* Images */}
          {editing ? (
            <ImagePickerComponent
              images={images}
              onImagesChange={setImages}
              maxImages={5}
            />
          ) : (
            entry.images && entry.images.length > 0 && (
              <View style={styles.imagesSection}>
                <ThemedText style={styles.imagesLabel}>Images:</ThemedText>
                <View style={styles.imagesGrid}>
                  {entry.images.map((image) => (
                    <View key={image.id} style={styles.imageItem}>
                      <Image 
                        source={{ uri: image.uri }} 
                        style={styles.displayImage}
                      />
                    </View>
                  ))}
                </View>
              </View>
            )
          )}

          {/* Voice Recording */}
          {editing && (
            <View style={styles.voiceDisabledContainer}>
              <ThemedText style={styles.voiceDisabledText}>
                Voice recording temporarily disabled
              </ThemedText>
            </View>
          )}

          {entry.audioRecording && !editing && (
            <View style={styles.audioContainer}>
              <TouchableOpacity 
                onPress={() => playAudio(entry.audioRecording!.uri)}
                style={[styles.playButton, { backgroundColor: colors.tint }]}
              >
                <IconSymbol 
                  name={isPlaying ? "pause.fill" : "play.fill"} 
                  size={20} 
                  color={colorScheme === 'dark' ? '#000000' : '#FFFFFF'} 
                />
              </TouchableOpacity>
              
              <View style={styles.audioInfo}>
                <ThemedText style={styles.audioTitle}>Voice Recording</ThemedText>
                <ThemedText style={styles.audioDuration}>
                  Duration: {formatDuration(entry.audioRecording.duration)}
                </ThemedText>
                <ThemedText style={styles.audioDate}>
                  Recorded: {formatDate(entry.audioRecording.createdAt)}
                </ThemedText>
              </View>
            </View>
          )}

          {/* Tags */}
          {editing ? (
            <View style={styles.inputSection}>
              <ThemedText style={styles.inputLabel}>Tags (Optional)</ThemedText>
              <TextInput
                style={[styles.tagsInput, { 
                  color: colors.text, 
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.border 
                }]}
                value={tags}
                onChangeText={setTags}
                placeholder="work, travel, family (separated by commas)"
                placeholderTextColor={colors.placeholder}
              />
            </View>
          ) : (
            entry.tags.length > 0 && (
              <View style={styles.tagsContainer}>
                <ThemedText style={styles.tagsLabel}>Tags:</ThemedText>
                <View style={styles.tagsList}>
                  {entry.tags.map((tag, index) => (
                    <View 
                      key={index} 
                      style={[styles.tag, { 
                        backgroundColor: colors.tint + '20', 
                        borderColor: colors.tint 
                      }]}
                    >
                      <ThemedText style={[styles.tagText, { color: colors.tint }]}>
                        #{tag}
                      </ThemedText>
                    </View>
                  ))}
                </View>
              </View>
            )
          )}

          {/* Last Updated */}
          {!editing && entry.updatedAt !== entry.createdAt && (
            <View style={styles.updatedContainer}>
              <ThemedText style={styles.updatedText}>
                Last updated: {formatDate(entry.updatedAt)} at {formatTime(entry.updatedAt)}
              </ThemedText>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginLeft: 8,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  metaContainer: {
    marginBottom: 24,
  },
  dateSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  dateText: {
    fontSize: 18,
    fontWeight: '600',
  },
  timeText: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
  },
  moodEditContainer: {
    marginTop: 16,
  },
  moodDisplay: {
    alignItems: 'center',
  },
  currentMood: {
    alignItems: 'center',
  },
  currentMoodEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  currentMoodLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  titleContainer: {
    marginBottom: 24,
  },
  entryTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  titleInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  contentContainer: {
    marginBottom: 24,
  },
  entryContent: {
    fontSize: 16,
    lineHeight: 24,
  },
  contentInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 200,
  },
  moodContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  moodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 2,
  },
  moodEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  moodLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  tagsContainer: {
    marginBottom: 24,
  },
  tagsLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    opacity: 0.8,
  },
  tagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
  },
  tagsInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  updatedContainer: {
    marginBottom: 24,
    alignItems: 'center',
  },
  updatedText: {
    fontSize: 12,
    opacity: 0.6,
    fontStyle: 'italic',
  },
  imagesSection: {
    marginBottom: 24,
  },
  imagesLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  imagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  imageItem: {
    width: '48%',
    borderRadius: 8,
    overflow: 'hidden',
  },
  displayImage: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#f0f0f0',
  },
  audioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
    gap: 12,
  },
  playButton: {
    padding: 12,
    borderRadius: 24,
  },
  audioInfo: {
    flex: 1,
  },
  audioTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  audioDuration: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 2,
  },
  audioDate: {
    fontSize: 12,
    opacity: 0.6,
  },
  voiceDisabledContainer: {
    padding: 16,
    marginBottom: 24,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
    borderRadius: 12,
  },
  voiceDisabledText: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.6,
  },
});
