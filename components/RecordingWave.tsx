import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

interface RecordingWaveProps {
  isRecording: boolean;
  amplitude?: number;
}

export default function RecordingWave({ isRecording, amplitude = 0.5 }: RecordingWaveProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Create animated values for each wave bar
  const waveValues = useRef(
    Array.from({ length: 20 }, () => new Animated.Value(0.2))
  ).current;

  const animationRefs = useRef<Animated.CompositeAnimation[]>([]);

  useEffect(() => {
    const currentAnimations = animationRefs.current;
    
    if (isRecording) {
      // Start wave animations
      waveValues.forEach((animatedValue, index) => {
        const animate = () => {
          const animation = Animated.sequence([
            Animated.timing(animatedValue, {
              toValue: Math.random() * amplitude + 0.2,
              duration: 100 + Math.random() * 200,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: false,
            }),
            Animated.timing(animatedValue, {
              toValue: 0.1 + Math.random() * 0.3,
              duration: 100 + Math.random() * 200,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: false,
            }),
          ]);

          animation.start(() => {
            if (isRecording) {
              animate();
            }
          });
          
          currentAnimations[index] = animation;
        };

        // Start each wave with a slight delay for more natural effect
        setTimeout(() => {
          if (isRecording) {
            animate();
          }
        }, index * 50);
      });
    } else {
      // Stop all animations and reset to base state
      currentAnimations.forEach(animation => {
        animation?.stop();
      });
      
      waveValues.forEach(animatedValue => {
        Animated.timing(animatedValue, {
          toValue: 0.1,
          duration: 300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        }).start();
      });
    }

    return () => {
      currentAnimations.forEach(animation => {
        animation?.stop();
      });
    };
  }, [isRecording, amplitude, waveValues]);

  return (
    <View style={styles.container}>
      <View style={styles.waveContainer}>
        {waveValues.map((animatedValue, index) => (
          <Animated.View
            key={index}
            style={[
              styles.wavebar,
              {
                backgroundColor: isRecording ? '#FF6B6B' : colors.tint,
                height: animatedValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [4, 40],
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                opacity: animatedValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.3, 1],
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 60,
  },
  waveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 60,
    gap: 3,
    paddingHorizontal: 20,
  },
  wavebar: {
    width: 4,
    borderRadius: 2,
    minHeight: 4,
  },
});
