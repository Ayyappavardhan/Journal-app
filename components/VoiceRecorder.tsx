import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { hapticSelection } from '@/utils/haptics';
import React from 'react';
import {
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';
import { IconSymbol } from './ui/IconSymbol';

interface VoiceRecorderProps {
  onTranscriptionComplete: (text: string) => void;
  onCancel: () => void;
}

export default function VoiceRecorder({ onCancel }: VoiceRecorderProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => { void hapticSelection(); onCancel(); }} style={styles.headerButton}>
          <IconSymbol name="xmark" size={24} color={colors.text} />
        </TouchableOpacity>
        <ThemedText style={styles.headerTitle}>Voice Recorder</ThemedText>
        <View style={styles.headerButton} />
      </View>

      <View style={styles.content}>
        {/* Coming Soon Section */}
        <View style={styles.comingSoonSection}>
          <View style={[
            styles.comingSoonIcon,
            { backgroundColor: colors.tint + '20', borderColor: colors.tint }
          ]}>
            <IconSymbol
              name="mic.fill"
              size={48}
              color={colors.tint}
            />
          </View>
          
          <ThemedText style={[styles.comingSoonTitle, { color: colors.text }]}>
            Voice to Text
          </ThemedText>
          
          <ThemedText style={[styles.comingSoonSubtitle, { color: colors.text, opacity: 0.7 }]}>
            Coming Soon
          </ThemedText>
          
          <ThemedText style={[styles.comingSoonDescription, { color: colors.text, opacity: 0.6 }]}>
            We&apos;re working on adding voice recording and transcription features to make journaling even easier.
          </ThemedText>
        </View>

        {/* Info Section */}
        <View style={styles.infoContainer}>
          <ThemedText style={[styles.infoText, { color: colors.text, opacity: 0.5 }]}>
            For now, you can use the text editor to write your journal entries.
          </ThemedText>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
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
    width: 40,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  comingSoonSection: {
    alignItems: 'center',
    marginBottom: 60,
  },
  comingSoonIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    marginBottom: 30,
  },
  comingSoonTitle: {
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 8,
  },
  comingSoonSubtitle: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 20,
  },
  comingSoonDescription: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  infoContainer: {
    width: '100%',
    paddingHorizontal: 20,
  },
  infoText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 18,
  },
});
