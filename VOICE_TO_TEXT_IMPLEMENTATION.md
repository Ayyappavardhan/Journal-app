# Voice-to-Text Implementation Guide

## Overview

This project implements voice-to-text functionality using the `expo-speech-recognition` library, which provides cross-platform speech recognition capabilities for iOS, Android, and Web platforms.

## Technology Stack

### Primary Library: `expo-speech-recognition`
- **Version**: 2.1.1 (latest as of implementation)
- **Platforms**: iOS, Android, Web
- **Features**: 
  - Real-time speech recognition
  - Interim results (partial transcription)
  - Volume metering
  - On-device and cloud-based recognition
  - Multiple language support
  - Audio recording during recognition

### Alternative Libraries (for reference)
- `@react-native-voice/voice`: Older, more established library but less Expo-integrated
- `expo-speech`: Text-to-speech (opposite functionality)

## Implementation Details

### 1. Configuration

#### App.json Configuration
```json
{
  "expo": {
    "plugins": [
      [
        "expo-speech-recognition",
        {
          "microphonePermission": "Allow Journal App to access the microphone to record voice memos for journal entries.",
          "speechRecognitionPermission": "Allow Journal App to use speech recognition to convert your voice to text for journal entries."
        }
      ]
    ],
    "ios": {
      "infoPlist": {
        "NSMicrophoneUsageDescription": "This app needs access to microphone to record voice memos for journal entries.",
        "NSSpeechRecognitionUsageDescription": "This app needs access to speech recognition to convert your voice to text for journal entries."
      }
    },
    "android": {
      "permissions": [
        "android.permission.RECORD_AUDIO"
      ]
    }
  }
}
```

#### Required Permissions
- **iOS**: `NSMicrophoneUsageDescription` and `NSSpeechRecognitionUsageDescription`
- **Android**: `RECORD_AUDIO` permission

### 2. Core Features Implemented

#### Real-time Transcription
- Uses `interimResults: true` to show partial transcription as user speaks
- Displays final results when speech recognition completes
- Automatically passes completed transcription to parent component

#### Visual Feedback
- Animated microphone icon during recording
- Volume level indicator showing audio input strength
- Recording status with pulsing animation
- Error display for various recognition issues

#### Error Handling
- Comprehensive error mapping for different failure scenarios:
  - `not-allowed`: Permission denied
  - `no-speech`: No speech detected
  - `network`: Network connectivity issues
  - `audio-capture`: Microphone access problems
  - And more...

#### Permission Management
- Automatic permission checking on component mount
- Permission request flow with user-friendly messaging
- Graceful fallback for denied permissions

### 3. Speech Recognition Settings

#### Optimal Configuration for Journal App
```typescript
ExpoSpeechRecognitionModule.start({
  lang: 'en-US',
  interimResults: true,
  continuous: false, // Stop after detecting end of speech
  maxAlternatives: 1,
  requiresOnDeviceRecognition: false, // Use cloud for better accuracy
  addsPunctuation: true, // Automatically add punctuation
  volumeChangeEventOptions: {
    enabled: true,
    intervalMillis: 100, // Volume updates every 100ms
  },
  iosTaskHint: 'dictation', // Optimize for dictation on iOS
  androidIntentOptions: {
    EXTRA_LANGUAGE_MODEL: 'free_form', // Better for longer sentences
    EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: 2000,
    EXTRA_MASK_OFFENSIVE_WORDS: false,
  },
});
```

### 4. Event Handling

#### Key Events
- `start`: Recognition started
- `result`: Transcription results (partial and final)
- `end`: Recognition stopped
- `error`: Error occurred
- `volumechange`: Audio input level changed

#### Event Flow
1. User taps microphone button
2. Permission check/request
3. Start recognition with `start()` method
4. Listen for `volumechange` events for visual feedback
5. Display `result` events as interim transcription
6. On final result or `end` event, pass text to parent component
7. Clean up and reset UI state

### 5. Platform-Specific Considerations

#### iOS
- Uses Apple's SFSpeechRecognizer
- Requires network connection for cloud-based recognition
- On-device recognition available but may have limitations
- Supports different task hints (dictation, search, confirmation)

#### Android
- Uses Android SpeechRecognizer API
- Different behavior based on Android version (13+ has more features)
- Multiple speech service packages available (Google, Samsung Bixby, etc.)
- Continuous mode and recording features only on Android 13+

#### Web
- Uses Web Speech API (webkitSpeechRecognition)
- Limited browser support (Chrome, Safari)
- Network-based recognition only

### 6. User Experience Features

#### Visual Indicators
- Microphone icon changes based on state
- Volume meter shows audio input level
- Pulsing animation during active recording
- Color-coded error states

#### Control Options
- Start/Stop recording buttons
- Cancel option to abort recognition
- Clear error states
- Automatic cleanup on component unmount

### 7. Development Build Requirement

**Important**: This implementation requires a development build and cannot run in Expo Go because:
- Native speech recognition APIs require custom native code
- Permissions need to be properly configured in native app manifests
- Speech recognition modules need native platform access

#### Building for Production
1. Run `expo prebuild` to generate native code
2. Build using EAS Build or local development build
3. Test on physical devices (simulators may have limitations)

### 8. Testing Recommendations

#### Testing Scenarios
- Test with different speech patterns (fast/slow speech)
- Test background noise handling
- Test permission denial/granting flows
- Test network connectivity issues
- Test different languages if supported
- Test on various device models and OS versions

#### Known Limitations
- May not work well in very noisy environments
- Accuracy depends on speech clarity and internet connection
- Some accents or speech patterns may have lower accuracy
- Battery usage during extended voice recognition sessions

### 9. Future Enhancements

#### Possible Improvements
- Language selection dropdown
- Custom vocabulary for better accuracy
- Audio playback of recorded snippets
- Offline recognition for privacy-sensitive users
- Speech recognition settings/preferences
- Integration with device accessibility features

## Troubleshooting

### Common Issues
1. **"Speech recognition unavailable"**: Check if device supports speech recognition
2. **"Permission denied"**: User needs to grant microphone/speech recognition permissions
3. **"No speech detected"**: User may need to speak louder or closer to microphone
4. **Network errors**: Check internet connection for cloud-based recognition

### Debug Steps
1. Check `ExpoSpeechRecognitionModule.isRecognitionAvailable()`
2. Verify permissions with `getPermissionsAsync()`
3. Test with simple, clear speech patterns
4. Check device-specific speech recognition settings
5. Verify app.json configuration is correct

## Resources

- [expo-speech-recognition Documentation](https://www.npmjs.com/package/expo-speech-recognition)
- [iOS Speech Framework](https://developer.apple.com/documentation/speech)
- [Android SpeechRecognizer](https://developer.android.com/reference/android/speech/SpeechRecognizer)
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
