import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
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
import { IconSymbol } from '@/components/ui/IconSymbol';
import VoiceRecorder from '@/components/VoiceRecorder';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { JournalStorage } from '@/services/JournalStorage';
import { ImageAttachment, JournalEntry } from '@/types/journal';
import { hapticImpactLight, hapticSelection, hapticSuccess, hapticWarning } from '@/utils/haptics';
import { MOOD_OPTIONS } from '@/utils/journal';

export default function NewEntryScreen() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<'happy' | 'sad' | 'neutral' | 'excited' | 'anxious' | undefined>(undefined);
  const [tags, setTags] = useState('');
  const [images, setImages] = useState<ImageAttachment[]>([]);
  const [saving, setSaving] = useState(false);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const handleSave = async () => {
    void hapticImpactLight();
    if (!content.trim()) {
      Alert.alert('Error', 'Please write something for your journal entry');
      return;
    }

    if (!selectedMood) {
      Alert.alert('Error', 'Please select how you\'re feeling');
      return;
    }

    setSaving(true);

    try {
      const entry: JournalEntry = {
        id: JournalStorage.generateId(),
        title: title.trim(),
        content: content.trim(),
        date: new Date().toISOString(),
        mood: selectedMood,
        tags: tags
          .split(',')
          .map(tag => tag.trim())
          .filter(tag => tag.length > 0),
        images: images.length > 0 ? images : undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await JournalStorage.saveEntry(entry);
      
      Alert.alert(
        'Success', 
        'Your journal entry has been saved!',
        [
          {
            text: 'OK',
            onPress: () => router.back()
          }
        ]
      );
      void hapticSuccess();
    } catch (error) {
      console.error('Error saving entry:', error);
      Alert.alert('Error', 'Failed to save your journal entry');
      void hapticWarning();
    } finally {
      setSaving(false);
    }
  };

  const handleVoiceRecorderOpen = () => {
    void hapticSelection();
    setShowVoiceRecorder(true);
  };

  const handleVoiceRecorderClose = () => {
    setShowVoiceRecorder(false);
  };

  const handleTranscriptionComplete = (transcribedText: string) => {
    // Append the transcribed text to the existing content
    const newContent = content.length > 0 
      ? content + '\n\n' + transcribedText 
      : transcribedText;
    setContent(newContent);
    setShowVoiceRecorder(false);
  };

  const handleCancel = () => {
    void hapticSelection();
    if (title.trim() || content.trim() || tags.trim() || images.length > 0) {
      Alert.alert(
        'Discard Changes',
        'Are you sure you want to discard your changes?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Discard', 
            style: 'destructive',
            onPress: () => router.back()
          }
        ]
      );
    } else {
      router.back();
    }
  };

  return (
    <ThemedView style={styles.container}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
            <IconSymbol name="xmark" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>New Entry</ThemedText>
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
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Date */}
          <View style={styles.dateContainer}>
            <ThemedText style={styles.dateText}>
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </ThemedText>
          </View>

          {/* Title Input */}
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

          {/* Mood Selection */}
          <View style={styles.inputSection}>
            <ThemedText style={styles.inputLabel}>How are you feeling?</ThemedText>
            <View style={styles.moodContainer}>
              {MOOD_OPTIONS.map((mood) => (
                <TouchableOpacity
                  key={mood.value}
                  onPress={() => { void hapticSelection(); setSelectedMood(mood.value); }}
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

          {/* Content Input */}
          <View style={styles.inputSection}>
            <ThemedText style={styles.inputLabel}>What&apos;s on your mind?</ThemedText>
            <TextInput
              style={[styles.contentInput, styles.courierPrimeFont, { 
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

          {/* Voice Recording */}
          <View style={styles.inputSection}>
            <ThemedText style={styles.inputLabel}>Voice to Text</ThemedText>
            <TouchableOpacity
              onPress={handleVoiceRecorderOpen}
              style={[styles.voiceButton, { backgroundColor: colors.tint }]}
            >
              <IconSymbol name="mic.fill" size={20} color={colorScheme === 'dark' ? '#000000' : '#FFFFFF'} />
              <ThemedText style={[
                styles.voiceButtonText,
                { color: colorScheme === 'dark' ? '#000000' : '#FFFFFF' }
              ]}>
                Record voice memo
              </ThemedText>
            </TouchableOpacity>
            <ThemedText style={styles.helperText}>
              Tap to record your thoughts and automatically convert them to text
            </ThemedText>
          </View>

          {/* Image Picker */}
          <ImagePickerComponent
            images={images}
            onImagesChange={setImages}
            maxImages={5}
          />

          {/* Tags Input */}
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
            <ThemedText style={styles.helperText}>
              Separate tags with commas to organize your entries
            </ThemedText>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Voice Recorder Modal */}
      <Modal
        visible={showVoiceRecorder}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <VoiceRecorder
          onTranscriptionComplete={handleTranscriptionComplete}
          onCancel={handleVoiceRecorderClose}
        />
      </Modal>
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
    fontFamily: 'CourierPrime',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'CourierPrime',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  dateContainer: {
    marginBottom: 24,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    opacity: 0.8,
    fontFamily: 'CourierPrime',
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    fontFamily: 'CourierPrime',
  },
  titleInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontFamily: 'CourierPrime',
  },
  moodContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  moodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 2,
  },
  moodEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  moodLabel: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'CourierPrime',
  },
  contentInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 200,
    fontFamily: 'CourierPrime',
  },
  courierPrimeFont: {
    fontFamily: 'CourierPrime',
  },
  tagsInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontFamily: 'CourierPrime',
  },
  helperText: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 4,
    fontFamily: 'CourierPrime',
  },
  voiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 12,
  },
  voiceButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'CourierPrime',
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
    fontFamily: 'CourierPrime',
  },
});
