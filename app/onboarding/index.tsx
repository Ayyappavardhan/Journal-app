import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { OnboardingStorage } from '@/services/OnboardingStorage';
import { hapticSelection, hapticSuccess } from '@/utils/haptics';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
    Animated,
    Image,
    Platform,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface OnboardingScreenData {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  color: string;
}

const onboardingScreens: OnboardingScreenData[] = [
  {
    id: 1,
    title: 'Journal App',
    subtitle: 'Your Daily Digital Companion',
    description: 'Welcome to your personal space for thoughts, memories, and reflections. Start your journey of self-discovery today.',
    icon: '📖',
    color: '#000000',
  },
  {
    id: 2,
    title: 'Benefits of Daily Journaling',
    subtitle: 'Transform Your Mind & Life',
    description: 'Reduce stress, improve mental clarity, track personal growth, and create lasting memories. Just 5 minutes a day can make a difference.',
    icon: '🌱',
    color: '#333333',
  },
  {
    id: 3,
    title: 'What We\'re Shipping',
    subtitle: 'Powerful Features for You',
    description: 'Write, record voice memos, track moods, add tags, and review your journey with beautiful calendar views. Everything synced securely.',
    icon: '✨',
    color: '#666666',
  },
  {
    id: 4,
    title: 'Ready to Start?',
    subtitle: 'Your Journey Begins Now',
    description: 'Take the first step towards mindful living. Create your first entry and discover the power of daily reflection.',
    icon: '🚀',
    color: '#000000',
  },
];

const STATUS_BAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 24;

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const animateToNext = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -50,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCurrentIndex(prev => prev + 1);
      slideAnim.setValue(50);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const handleNext = () => {
    void hapticSelection();
    if (currentIndex < onboardingScreens.length - 1) {
      animateToNext();
    } else {
      handleGetStarted();
    }
  };

  const handleSkip = () => {
    void hapticSelection();
    setCurrentIndex(onboardingScreens.length - 1);
  };

  const handleGetStarted = async () => {
    setIsLoading(true);
    try {
      await OnboardingStorage.markOnboardingCompleted();
      router.replace('/(tabs)');
      void hapticSuccess();
    } catch (error) {
      console.error('Error completing onboarding:', error);
      router.replace('/(tabs)');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 50,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentIndex(prev => prev - 1);
        slideAnim.setValue(-50);
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }
  };

  const currentScreen = onboardingScreens[currentIndex];
  const isLastScreen = currentIndex === onboardingScreens.length - 1;

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          {currentIndex > 0 ? (
            <TouchableOpacity onPress={() => { void hapticSelection(); handleBack(); }} style={styles.headerButton}>
              <ThemedText style={[styles.headerButtonText, { color: colors.text }]}>
                Back
              </ThemedText>
            </TouchableOpacity>
          ) : (
            <View style={styles.headerButton} />
          )}
          
          {/* Small logo in header for brand consistency */}
          <Image
            source={require('@/assets/images/logo.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          
          {!isLastScreen && (
            <TouchableOpacity onPress={handleSkip} style={styles.headerButton}>
              <ThemedText style={[styles.headerButtonText, { color: colors.tint }]}>
                Skip
              </ThemedText>
            </TouchableOpacity>
          )}
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          {onboardingScreens.map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                {
                  backgroundColor: index <= currentIndex ? colors.tint : colors.border,
                  width: index === currentIndex ? 24 : 8,
                }
              ]}
            />
          ))}
        </View>

        {/* Content */}
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          {/* Large App Logo for first screen - centered in screen */}
          {currentIndex === 0 && (
            <View style={styles.logoContainer}>
              <Image
                source={require('@/assets/images/logo.png')}
                style={styles.appLogo}
                resizeMode="contain"
              />
            </View>
          )}

          {/* Icon - only show for non-first screens, centered in screen */}
          {currentIndex !== 0 && (
            <View style={[styles.iconContainer, { backgroundColor: colors.subtle }]}>
              <Text style={styles.icon}>{currentScreen.icon}</Text>
            </View>
          )}

          {/* Text Content - positioned below logo/icon */}
          <View style={[styles.textContainer, currentIndex === 0 ? styles.firstScreenTextContainer : styles.allScreensTextContainer]}>
            <ThemedText style={[
              styles.title, 
              { color: colors.text },
              currentIndex === 0 && styles.firstScreenTitle
            ]}>
              {currentScreen.title}
            </ThemedText>
            
            <ThemedText style={[
              styles.subtitle, 
              { color: colors.tint },
              currentIndex === 0 && styles.firstScreenSubtitle
            ]}>
              {currentScreen.subtitle}
            </ThemedText>
            
            <ThemedText style={[
              styles.description, 
              { color: colors.text },
              currentIndex === 0 && styles.firstScreenDescription
            ]}>
              {currentScreen.description}
            </ThemedText>
          </View>
        </Animated.View>

        {/* Bottom Actions */}
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            onPress={handleNext}
            style={[styles.nextButton, { backgroundColor: colors.tint }]}
            disabled={isLoading}
          >
            <ThemedText style={[
              styles.nextButtonText,
              { color: colorScheme === 'dark' ? '#000000' : '#FFFFFF' }
            ]}>
              {isLoading ? 'Loading...' : isLastScreen ? 'Get Started' : 'Next'}
            </ThemedText>
          </TouchableOpacity>

          {isLastScreen && (
            <ThemedText style={[styles.footerText, { color: colors.muted }]}>
              Ready to begin your journaling journey?
            </ThemedText>
          )}
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Math.max(STATUS_BAR_HEIGHT, 20),
    paddingBottom: 10,
    minHeight: 60,
  },
  headerButton: {
    padding: 8,
    minWidth: 60,
  },
  headerButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  headerLogo: {
    width: 32,
    height: 32,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  progressDot: {
    height: 8,
    borderRadius: 4,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 20,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  icon: {
    fontSize: 48,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  appLogo: {
    width: 120,
    height: 120,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    maxWidth: '100%',
  },
  firstScreenTextContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    maxWidth: '100%',
  },
  allScreensTextContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    maxWidth: '100%',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
    fontFamily: 'CourierPrime',
    paddingHorizontal: 10,
    lineHeight: 34,
  },
  firstScreenTitle: {
    fontSize: 32,
    lineHeight: 38,
    marginBottom: 16,
    paddingHorizontal: 0,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'CourierPrime',
    paddingHorizontal: 10,
    lineHeight: 24,
  },
  firstScreenSubtitle: {
    fontSize: 20,
    lineHeight: 26,
    marginBottom: 24,
    paddingHorizontal: 0,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    opacity: 0.8,
    fontFamily: 'CourierPrime',
    paddingHorizontal: 10,
  },
  firstScreenDescription: {
    fontSize: 17,
    lineHeight: 26,
    paddingHorizontal: 0,
    marginBottom: 20,
  },
  bottomContainer: {
    paddingBottom: Math.max(40, STATUS_BAR_HEIGHT),
    alignItems: 'center',
  },
  nextButton: {
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 25,
    minWidth: 200,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'CourierPrime',
  },
  footerText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 16,
    fontFamily: 'CourierPrime',
  },
});
