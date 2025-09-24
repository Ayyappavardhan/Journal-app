import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
    Alert,
    Dimensions,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';

import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { ImageAttachment } from '@/types/journal';
import { hapticImpactLight, hapticSelection, hapticWarning } from '@/utils/haptics';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';
import { IconSymbol } from './ui/IconSymbol';

interface ImagePickerComponentProps {
  images: ImageAttachment[];
  onImagesChange: (images: ImageAttachment[]) => void;
  maxImages?: number;
}

const { width: screenWidth } = Dimensions.get('window');
const imageSize = (screenWidth - 60) / 3; // 3 images per row with margins

export function ImagePickerComponent({ 
  images, 
  onImagesChange, 
  maxImages = 5 
}: ImagePickerComponentProps) {
  const [showFullImage, setShowFullImage] = useState<string | null>(null);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const generateImageId = () => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  };

  const pickImage = async () => {
    try {
      // Request permission if needed
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'We need access to your photos to attach images to your journal entries.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.8,
        allowsEditing: false,
        selectionLimit: maxImages - images.length,
      });

      if (!result.canceled && result.assets) {
        const newImages: ImageAttachment[] = result.assets.map(asset => ({
          id: generateImageId(),
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
          fileSize: asset.fileSize,
          mimeType: asset.mimeType,
          createdAt: new Date().toISOString(),
        }));

        onImagesChange([...images, ...newImages]);
        void hapticImpactLight();
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const takePhoto = async () => {
    try {
      // Request camera permission
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'We need access to your camera to take photos for your journal entries.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        const newImage: ImageAttachment = {
          id: generateImageId(),
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
          fileSize: asset.fileSize,
          mimeType: asset.mimeType,
          createdAt: new Date().toISOString(),
        };

        onImagesChange([...images, newImage]);
        void hapticImpactLight();
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const removeImage = (imageId: string) => {
    void hapticWarning();
    Alert.alert(
      'Remove Image',
      'Are you sure you want to remove this image?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            onImagesChange(images.filter(img => img.id !== imageId));
          },
        },
      ]
    );
  };

  const showImageOptions = () => {
    if (images.length >= maxImages) {
      void hapticWarning();
      Alert.alert('Maximum Images', `You can attach up to ${maxImages} images per entry.`);
      return;
    }

    Alert.alert(
      'Add Image',
      'Choose how you want to add an image to your journal entry.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Take Photo', onPress: () => { void hapticSelection(); void takePhoto(); } },
        { text: 'Choose from Library', onPress: () => { void hapticSelection(); void pickImage(); } },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ThemedText style={styles.inputLabel}>Images (Optional)</ThemedText>
      
      {/* Image Grid */}
      {images.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.imageScrollView}
          contentContainerStyle={styles.imageScrollContent}
        >
          {images.map((image) => (
            <View key={image.id} style={styles.imageContainer}>
              <TouchableOpacity
                onPress={() => setShowFullImage(image.uri)}
                style={styles.imageWrapper}
              >
                <Image source={{ uri: image.uri }} style={styles.thumbnailImage} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => removeImage(image.id)}
                style={[styles.removeButton, { backgroundColor: colors.background }]}
              >
                <IconSymbol name="xmark" size={12} color={colors.text} />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Add Image Button */}
      <TouchableOpacity
        onPress={showImageOptions}
        style={[styles.addButton, { 
          backgroundColor: colors.cardBackground,
          borderColor: colors.border,
        }]}
        disabled={images.length >= maxImages}
      >
        <IconSymbol 
          name="photo.badge.plus" 
          size={24} 
          color={images.length >= maxImages ? colors.border : colors.tint} 
        />
        <ThemedText style={[
          styles.addButtonText,
          { color: images.length >= maxImages ? colors.border : colors.tint }
        ]}>
          {images.length >= maxImages 
            ? `Maximum ${maxImages} images` 
            : images.length === 0 
              ? 'Add images to your entry' 
              : `Add more images (${images.length}/${maxImages})`
          }
        </ThemedText>
      </TouchableOpacity>

      <ThemedText style={styles.helperText}>
        Tap to add photos from your camera or gallery
      </ThemedText>

      {/* Full Image Modal */}
      <Modal
        visible={showFullImage !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowFullImage(null)}
      >
        <View style={styles.fullImageModal}>
          <TouchableOpacity
            style={styles.fullImageBackdrop}
            onPress={() => setShowFullImage(null)}
          >
            <ThemedView style={styles.fullImageContainer}>
              <TouchableOpacity
                style={[styles.closeButton, { backgroundColor: colors.background + 'CC' }]}
                onPress={() => setShowFullImage(null)}
              >
                <IconSymbol name="xmark" size={20} color={colors.text} />
              </TouchableOpacity>
              {showFullImage && (
                <Image
                  source={{ uri: showFullImage }}
                  style={styles.fullImage}
                  resizeMode="contain"
                />
              )}
            </ThemedView>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    fontFamily: 'CourierPrime',
  },
  imageScrollView: {
    marginBottom: 12,
  },
  imageScrollContent: {
    paddingHorizontal: 4,
  },
  imageContainer: {
    marginRight: 12,
    position: 'relative',
  },
  imageWrapper: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  thumbnailImage: {
    width: imageSize,
    height: imageSize,
    backgroundColor: '#F0F0F0',
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    gap: 12,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'CourierPrime',
  },
  helperText: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 4,
    fontFamily: 'CourierPrime',
  },
  fullImageModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
  },
  fullImageBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImageContainer: {
    flex: 1,
    width: '100%',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  fullImage: {
    flex: 1,
    width: '100%',
  },
});
