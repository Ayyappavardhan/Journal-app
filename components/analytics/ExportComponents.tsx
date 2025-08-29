import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { EXPORT_FORMATS, ExportOptions, ExportService } from '@/services/ExportService';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

interface ExportModalProps {
  visible: boolean;
  onClose: () => void;
  entries: any[]; // JournalEntry[]
  isPremium: boolean;
}

export const ExportModal: React.FC<ExportModalProps> = ({ 
  visible, 
  onClose, 
  entries, 
  isPremium = false 
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [selectedFormat, setSelectedFormat] = useState<ExportOptions['format']>('txt');
  const [includeAnalytics, setIncludeAnalytics] = useState(true);
  const [includeAchievements, setIncludeAchievements] = useState(true);
  const [includeMoodData, setIncludeMoodData] = useState(true);
  const [includeImages, setIncludeImages] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!isPremium && EXPORT_FORMATS.find(f => f.key === selectedFormat)?.premium) {
      Alert.alert(
        'Premium Feature',
        'This export format is available with Premium subscription. Upgrade to unlock advanced export options!',
        [{ text: 'OK' }]
      );
      return;
    }

    setIsExporting(true);
    
    try {
      const exportOptions: ExportOptions = {
        format: selectedFormat,
        includeAnalytics,
        includeAchievements,
        includeMoodData,
        includeImages,
      };

      const { uri, filename } = await ExportService.exportData(entries, exportOptions);
      
      Alert.alert(
        'Export Successful',
        `Your journal has been exported as ${filename}. Would you like to share it?`,
        [
          { text: 'Keep Private', style: 'cancel' },
          { 
            text: 'Share', 
            onPress: () => ExportService.shareExport(uri, filename),
          },
        ]
      );
      
      onClose();
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert(
        'Export Failed',
        'There was an error exporting your journal. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsExporting(false);
    }
  };

  const formatInfo = EXPORT_FORMATS.find(f => f.key === selectedFormat);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>Export Journal</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={[styles.closeText, { color: colors.tint }]}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Export Format Selection */}
          <View style={[styles.section, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Choose Format</Text>
            
            {EXPORT_FORMATS.map((format) => (
              <TouchableOpacity
                key={format.key}
                style={[
                  styles.formatOption,
                  selectedFormat === format.key && { 
                    backgroundColor: colors.subtle,
                    borderColor: colors.tint 
                  }
                ]}
                onPress={() => setSelectedFormat(format.key)}
                disabled={format.premium && !isPremium}
              >
                <View style={styles.formatHeader}>
                  <View style={styles.formatInfo}>
                    <Text style={styles.formatIcon}>{format.icon}</Text>
                    <View style={styles.formatText}>
                      <View style={styles.formatTitleRow}>
                        <Text style={[styles.formatTitle, { color: colors.text }]}>
                          {format.label}
                        </Text>
                        {format.premium && (
                          <View style={[styles.premiumBadge, { backgroundColor: colors.tint }]}>
                            <Text style={styles.premiumText}>PRO</Text>
                          </View>
                        )}
                      </View>
                      <Text style={[styles.formatDescription, { color: colors.muted }]}>
                        {format.description}
                      </Text>
                    </View>
                  </View>
                  <View style={[
                    styles.radioCircle,
                    { borderColor: colors.tint },
                    selectedFormat === format.key && { backgroundColor: colors.tint }
                  ]}>
                    {selectedFormat === format.key && (
                      <View style={styles.radioInner} />
                    )}
                  </View>
                </View>
                
                {format.premium && !isPremium && (
                  <Text style={[styles.premiumNote, { color: colors.muted }]}>
                    Upgrade to Premium to unlock this format
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Export Options */}
          <View style={[styles.section, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>What to Include</Text>
            
            <View style={styles.optionRow}>
              <Text style={[styles.optionLabel, { color: colors.text }]}>
                📊 Analytics & Insights
              </Text>
              <Switch
                value={includeAnalytics}
                onValueChange={setIncludeAnalytics}
                trackColor={{ false: colors.border, true: colors.tint }}
                thumbColor={colors.cardBackground}
              />
            </View>

            <View style={styles.optionRow}>
              <Text style={[styles.optionLabel, { color: colors.text }]}>
                🏆 Achievements & Badges
              </Text>
              <Switch
                value={includeAchievements}
                onValueChange={setIncludeAchievements}
                trackColor={{ false: colors.border, true: colors.tint }}
                thumbColor={colors.cardBackground}
              />
            </View>

            <View style={styles.optionRow}>
              <Text style={[styles.optionLabel, { color: colors.text }]}>
                😊 Mood Data & Patterns
              </Text>
              <Switch
                value={includeMoodData}
                onValueChange={setIncludeMoodData}
                trackColor={{ false: colors.border, true: colors.tint }}
                thumbColor={colors.cardBackground}
              />
            </View>

            <View style={[styles.optionRow, { opacity: 0.5 }]}>
              <Text style={[styles.optionLabel, { color: colors.text }]}>
                🖼️ Images (Coming Soon)
              </Text>
              <Switch
                value={includeImages}
                onValueChange={setIncludeImages}
                disabled={true}
                trackColor={{ false: colors.border, true: colors.tint }}
                thumbColor={colors.cardBackground}
              />
            </View>
          </View>

          {/* Export Preview */}
          <View style={[styles.section, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Export Preview</Text>
            <View style={styles.previewStats}>
              <View style={styles.previewStat}>
                <Text style={[styles.previewNumber, { color: colors.tint }]}>
                  {entries.length}
                </Text>
                <Text style={[styles.previewLabel, { color: colors.muted }]}>
                  Entries
                </Text>
              </View>
              <View style={styles.previewStat}>
                <Text style={[styles.previewNumber, { color: colors.tint }]}>
                  {formatInfo?.label}
                </Text>
                <Text style={[styles.previewLabel, { color: colors.muted }]}>
                  Format
                </Text>
              </View>
            </View>
            
            {formatInfo && (
              <Text style={[styles.previewDescription, { color: colors.text }]}>
                {formatInfo.icon} {formatInfo.description}
              </Text>
            )}
          </View>
        </ScrollView>

        {/* Export Button */}
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <TouchableOpacity
            style={[
              styles.exportButton,
              { backgroundColor: colors.tint },
              isExporting && styles.exportButtonDisabled
            ]}
            onPress={handleExport}
            disabled={isExporting}
          >
            {isExporting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.exportButtonText}>
                📤 Export Journal
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

interface ExportButtonProps {
  entries: any[];
  isPremium?: boolean;
}

export const ExportButton: React.FC<ExportButtonProps> = ({ 
  entries, 
  isPremium = false 
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [showModal, setShowModal] = useState(false);

  if (entries.length === 0) {
    return null;
  }

  return (
    <>
      <TouchableOpacity
        style={[styles.quickExportButton, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
        onPress={() => setShowModal(true)}
      >
        <Text style={styles.exportIcon}>📤</Text>
        <View style={styles.exportInfo}>
          <Text style={[styles.exportTitle, { color: colors.text }]}>
            Export Journal
          </Text>
          <Text style={[styles.exportSubtitle, { color: colors.muted }]}>
            {entries.length} entries • Multiple formats
          </Text>
        </View>
        <Text style={[styles.arrow, { color: colors.tint }]}>›</Text>
      </TouchableOpacity>

      <ExportModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        entries={entries}
        isPremium={isPremium}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'CourierPrime',
  },
  closeButton: {
    padding: 10,
  },
  closeText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    borderRadius: 12,
    padding: 20,
    marginVertical: 10,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    fontFamily: 'CourierPrime',
  },
  formatOption: {
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  formatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  formatInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  formatIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  formatText: {
    flex: 1,
  },
  formatTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  formatTitle: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'CourierPrime',
  },
  premiumBadge: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  premiumText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'CourierPrime',
  },
  formatDescription: {
    fontSize: 13,
    marginTop: 2,
    fontFamily: 'CourierPrime',
  },
  premiumNote: {
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
    fontFamily: 'CourierPrime',
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'white',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  optionLabel: {
    fontSize: 16,
    fontFamily: 'CourierPrime',
  },
  previewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 15,
  },
  previewStat: {
    alignItems: 'center',
  },
  previewNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'CourierPrime',
  },
  previewLabel: {
    fontSize: 12,
    marginTop: 4,
    fontFamily: 'CourierPrime',
  },
  previewDescription: {
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'CourierPrime',
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
  },
  exportButton: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportButtonDisabled: {
    opacity: 0.6,
  },
  exportButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'CourierPrime',
  },
  quickExportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginVertical: 10,
  },
  exportIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  exportInfo: {
    flex: 1,
  },
  exportTitle: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'CourierPrime',
  },
  exportSubtitle: {
    fontSize: 13,
    marginTop: 2,
    fontFamily: 'CourierPrime',
  },
  arrow: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});
