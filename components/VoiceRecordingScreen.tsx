import Voice, { SpeechErrorEvent, SpeechResultsEvent } from '@react-native-voice/voice';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Platform,
  StyleSheet,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';

import RecordingWave from '@/components/RecordingWave';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

interface VoiceRecordingScreenProps {
  onRecordingComplete: (text: string) => void;
}

// Ripple Effect Component
const RippleEffect = ({ isRecording, size = 160 }: { isRecording: boolean; size?: number }) => {
  const ripple1 = useRef(new Animated.Value(0)).current;
  const ripple2 = useRef(new Animated.Value(0)).current;
  const ripple3 = useRef(new Animated.Value(0)).current;
  
  const colorScheme = useColorScheme();
  const theme = (colorScheme ?? 'light') as 'light' | 'dark';
  const colors = Colors[theme];

  useEffect(() => {
    if (isRecording) {
      const createRipple = (animatedValue: Animated.Value, delay: number) => {
        const animation = Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(animatedValue, {
              toValue: 1,
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(animatedValue, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
          ])
        );
        animation.start();
        return animation;
      };

      const animations = [
        createRipple(ripple1, 0),
        createRipple(ripple2, 666),
        createRipple(ripple3, 1333),
      ];

      return () => {
        animations.forEach(anim => anim.stop());
      };
    } else {
      ripple1.setValue(0);
      ripple2.setValue(0);
      ripple3.setValue(0);
    }
  }, [isRecording, ripple1, ripple2, ripple3]);

  const createRippleStyle = (animatedValue: Animated.Value) => {
    const scaleValue = animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [0.8, 1.4],
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    return {
      position: 'absolute' as const,
      width: size + 40,
      height: size + 40,
      borderRadius: (size + 40) / 2,
      backgroundColor: colors.tint,
      opacity: animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0.6, 0],
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }),
      transform: [
        {
          scale: scaleValue,
        },
      ],
    };
  };

  return (
    <View style={{ position: 'absolute', justifyContent: 'center', alignItems: 'center' }}>
      <Animated.View style={createRippleStyle(ripple1)} />
      <Animated.View style={createRippleStyle(ripple2)} />
      <Animated.View style={createRippleStyle(ripple3)} />
    </View>
  );
};

export default function VoiceRecordingScreen({ onRecordingComplete }: VoiceRecordingScreenProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');
  
  const colorScheme = useColorScheme();
  const theme = (colorScheme ?? 'light') as 'light' | 'dark';
  const colors = Colors[theme];
  
  const durationInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Initialize Voice callbacks
    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechRecognized = onSpeechRecognized;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechError = onSpeechError;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechPartialResults = onSpeechPartialResults;

    startRecording();

    return () => {
      if (durationInterval.current) {
        clearInterval(durationInterval.current);
      }
      // Cleanup voice recognition
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const onSpeechStart = (e: any) => {
    console.log('Speech recognition started', e);
  };

  const onSpeechRecognized = (e: any) => {
    console.log('Speech recognized', e);
  };

  const onSpeechEnd = (e: any) => {
    console.log('Speech recognition ended', e);
  };

  const onSpeechError = (e: SpeechErrorEvent) => {
    console.log('Speech recognition error', e);
    setIsRecording(false);
    setIsProcessing(false);
    if (durationInterval.current) {
      clearInterval(durationInterval.current);
    }
    
    if (e.error?.message !== 'No speech input') {
      Alert.alert('Error', 'Speech recognition failed. Please try again.');
    }
  };

  const onSpeechResults = (e: SpeechResultsEvent) => {
    if (e.value && e.value.length > 0) {
      const result = e.value[0];
      setTranscribedText(result);
      console.log('Final speech results:', result);
    }
  };

  const onSpeechPartialResults = (e: SpeechResultsEvent) => {
    if (e.value && e.value.length > 0) {
      // Show the first partial result as live transcription
      if (e.value[0]) {
        setTranscribedText(e.value[0]);
      }
    }
  };

  async function startRecording() {
    try {
      setIsRecording(true);
      setTranscribedText('');
      
      // Haptic feedback on start
      if (Platform.OS === 'ios') {
        Vibration.vibrate(100);
      }

      // Start duration timer
      durationInterval.current = setInterval(() => {
        setDuration((prev: number) => prev + 1);
      }, 1000);

      // Start voice recognition
      await Voice.start('en-US');

    } catch (err) {
      console.error('Failed to start speech recognition', err);
      Alert.alert('Error', 'Failed to start voice recording. Please try again.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    }
  }

  async function pauseRecording() {
    if (!isRecording) return;
    
    try {
      await Voice.stop();
      setIsPaused(true);
      
      if (durationInterval.current) {
        clearInterval(durationInterval.current);
        durationInterval.current = null;
      }
    } catch (error) {
      console.error('Failed to pause recording', error);
    }
  }

  async function resumeRecording() {
    if (!isPaused) return;
    
    try {
      await Voice.start('en-US');
      setIsPaused(false);
      
      // Resume duration timer
      durationInterval.current = setInterval(() => {
        setDuration((prev: number) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Failed to resume recording', error);
    }
  }

  async function stopRecording() {
    if (!isRecording) return;

    setIsRecording(false);
    setIsProcessing(true);
    
    if (durationInterval.current) {
      clearInterval(durationInterval.current);
    }
    
    try {
      await Voice.stop();
      
      setIsProcessing(false);
      
      if (transcribedText.trim()) {
        onRecordingComplete(transcribedText);
      } else {
        Alert.alert('No text detected', 'Please try speaking again.');
      }
      
      router.back();
    } catch (error) {
      console.error('Failed to stop recording', error);
      Alert.alert('Error', 'Failed to process voice recording');
      setIsProcessing(false);
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const mm = (mins < 10 ? '0' : '') + mins.toString();
    const ss = (secs < 10 ? '0' : '') + secs.toString();
    return `${mm}:${ss}`;
  };

  const handleCancel = () => {
    if (isRecording) {
      Voice.stop();
    }
    router.back();
  };

  return (
    <ThemedView style={styles.container}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
          <IconSymbol name="xmark" size={24} color={colors.text} />
        </TouchableOpacity>
        <ThemedText style={styles.headerTitle}>Voice Recorder</ThemedText>
        <View style={styles.headerButton} />
      </View>

      <View style={styles.content}>
        {/* Duration Display Container */}
        <View style={styles.timerContainer}>
          <ThemedText style={[styles.durationLarge, { color: colors.text }]}>
            {formatDuration(duration)}
          </ThemedText>
        </View>

        {/* Main Recording Circle with Ripple Effect */}
        <View style={styles.recordingSection}>
          <RippleEffect isRecording={isRecording && !isPaused} size={160} />
          <View style={[styles.microphoneCircle, { backgroundColor: colors.tint }]}>
            <IconSymbol 
              name="mic.fill" 
              size={64} 
              color="#FFFFFF" 
            />
          </View>
        </View>

        {/* Wave Visualization */}
        <View style={styles.waveContainer}>
          <RecordingWave isRecording={isRecording && !isPaused} amplitude={0.8} />
        </View>

        {/* Live Transcription */}
        {transcribedText.length > 0 && (
          <View style={styles.transcriptionContainer}>
            <ThemedText style={[styles.transcriptionLabel, { color: colors.text }]}>
              Live transcription:
            </ThemedText>
            <View style={[styles.transcriptionBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
              <ThemedText style={[styles.transcriptionText, { color: colors.text }]}>
                {transcribedText}
              </ThemedText>
            </View>
          </View>
        )}

        {/* Control Buttons */}
        <View style={styles.controlButtonsContainer}>
          {isRecording ? (
            <>
              {/* Pause/Resume Button */}
              <TouchableOpacity
                onPress={isPaused ? resumeRecording : pauseRecording}
                style={[styles.controlButton, { backgroundColor: colors.accent }]}
              >
                <IconSymbol 
                  name={isPaused ? "play.fill" : "pause.fill"} 
                  size={24} 
                  color="#FFFFFF" 
                />
              </TouchableOpacity>
            </>
          ) : null}
        </View>

        {/* Processing Indicator */}
        {isProcessing && (
          <View style={styles.processingContainer}>
            <ThemedText style={styles.processingText}>
              Processing recording...
            </ThemedText>
          </View>
        )}
      </View>

      {/* Bottom Action Button */}
      <View style={styles.bottomContainer}>
        {isRecording ? (
          <TouchableOpacity
            onPress={stopRecording}
            style={[styles.stopRecordingButton, { backgroundColor: colors.accent }]}
          >
            <ThemedText style={styles.stopRecordingButtonText}>Stop recording</ThemedText>
          </TouchableOpacity>
        ) : null}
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
    paddingBottom: 10,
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
    paddingTop: 20,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  timerContainer: {
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
    width: '100%',
  },
  durationLarge: {
    fontSize: 36,
    fontWeight: '300',
    letterSpacing: 2,
    textAlign: 'center',
    lineHeight: 44,
  },
  recordingSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    height: 250,
    width: 250,
    position: 'relative',
  },
  microphoneCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  waveContainer: {
    height: 60,
    width: '100%',
    marginBottom: 40,
  },
  controlButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  processingContainer: {
    marginVertical: 20,
  },
  processingText: {
    fontSize: 16,
    fontStyle: 'italic',
    opacity: 0.7,
    textAlign: 'center',
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 20,
  },
  stopRecordingButton: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopRecordingButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  transcriptionContainer: {
    width: '100%',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  transcriptionLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    opacity: 0.7,
  },
  transcriptionBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    minHeight: 60,
    maxHeight: 120,
  },
  transcriptionText: {
    fontSize: 14,
    lineHeight: 20,
    fontStyle: 'italic',
  },
});
