import { JournalEntry } from '@/types/journal';
import { getTodayDateString } from '@/utils/journal';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { AchievementService } from './AchievementService';
import { AnalyticsService } from './AnalyticsService';

export interface ExportOptions {
  format: 'pdf' | 'json' | 'txt' | 'csv';
  includeAnalytics: boolean;
  includeAchievements: boolean;
  includeMoodData: boolean;
  includeImages: boolean;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export class ExportService {
  private static formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  private static formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // Generate Analytics Report in HTML format (for PDF conversion)
  static async generateAnalyticsReport(entries: JournalEntry[]): Promise<string> {
    const writingAnalytics = AnalyticsService.calculateWritingAnalytics(entries);
    const moodAnalytics = AnalyticsService.calculateMoodAnalytics(entries);
    const timeAnalytics = AnalyticsService.calculateTimeAnalytics(entries);
    const achievements = AchievementService.calculateAchievements(entries);
    const insights = AnalyticsService.generateInsights(entries);

    const unlockedAchievements = achievements.filter(a => a.isUnlocked);
    const currentDate = new Date().toLocaleDateString();

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Journal Analytics Report</title>
    <style>
        body { 
            font-family: 'CourierPrime', monospace; 
            line-height: 1.6; 
            color: #2C1810; 
            max-width: 800px; 
            margin: 0 auto; 
            padding: 20px; 
        }
        .header { 
            text-align: center; 
            border-bottom: 2px solid #8B5A3C; 
            padding-bottom: 20px; 
            margin-bottom: 30px; 
        }
        .title { 
            color: #8B5A3C; 
            font-size: 24px; 
            margin: 0; 
        }
        .subtitle { 
            color: #6B6B6B; 
            margin: 5px 0; 
        }
        .section { 
            margin: 30px 0; 
            padding: 20px; 
            border: 1px solid #E8DDD4; 
            border-radius: 10px; 
            background: #FDFAF7; 
        }
        .section-title { 
            color: #8B5A3C; 
            font-size: 18px; 
            margin-bottom: 15px; 
            border-bottom: 1px solid #E8DDD4; 
            padding-bottom: 5px; 
        }
        .stat-grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); 
            gap: 15px; 
            margin: 20px 0; 
        }
        .stat-item { 
            text-align: center; 
            padding: 15px; 
            background: white; 
            border-radius: 8px; 
            box-shadow: 0 2px 4px rgba(0,0,0,0.1); 
        }
        .stat-number { 
            font-size: 24px; 
            font-weight: bold; 
            color: #8B5A3C; 
            display: block; 
        }
        .stat-label { 
            color: #6B6B6B; 
            font-size: 12px; 
            margin-top: 5px; 
        }
        .achievement { 
            display: flex; 
            align-items: center; 
            margin: 10px 0; 
            padding: 10px; 
            background: white; 
            border-radius: 8px; 
            border-left: 4px solid #8B5A3C; 
        }
        .achievement-emoji { 
            font-size: 24px; 
            margin-right: 15px; 
        }
        .achievement-info { 
            flex: 1; 
        }
        .achievement-title { 
            font-weight: bold; 
            color: #2C1810; 
        }
        .achievement-desc { 
            color: #6B6B6B; 
            font-size: 14px; 
        }
        .insight { 
            margin: 10px 0; 
            padding: 15px; 
            background: #F8F4F0; 
            border-radius: 8px; 
            border-left: 4px solid #D4A574; 
        }
        .mood-bar { 
            display: flex; 
            align-items: center; 
            margin: 10px 0; 
        }
        .mood-label { 
            width: 100px; 
            font-size: 14px; 
        }
        .mood-progress { 
            flex: 1; 
            height: 20px; 
            background: #E8DDD4; 
            border-radius: 10px; 
            margin: 0 10px; 
            position: relative; 
        }
        .mood-fill { 
            height: 100%; 
            border-radius: 10px; 
            position: absolute; 
        }
        .mood-percentage { 
            font-weight: bold; 
            color: #8B5A3C; 
        }
        .footer { 
            text-align: center; 
            margin-top: 40px; 
            padding-top: 20px; 
            border-top: 1px solid #E8DDD4; 
            color: #6B6B6B; 
            font-size: 12px; 
        }
    </style>
</head>
<body>
    <div class="header">
        <h1 class="title">📊 Journal Analytics Report</h1>
        <p class="subtitle">Generated on ${currentDate}</p>
        <p class="subtitle">Analysis of ${entries.length} journal entries</p>
    </div>

    <div class="section">
        <h2 class="section-title">✍️ Writing Statistics</h2>
        <div class="stat-grid">
            <div class="stat-item">
                <span class="stat-number">${writingAnalytics.totalEntries}</span>
                <div class="stat-label">Total Entries</div>
            </div>
            <div class="stat-item">
                <span class="stat-number">${writingAnalytics.totalWords.toLocaleString()}</span>
                <div class="stat-label">Total Words</div>
            </div>
            <div class="stat-item">
                <span class="stat-number">${writingAnalytics.averageWordsPerEntry}</span>
                <div class="stat-label">Avg Words/Entry</div>
            </div>
            <div class="stat-item">
                <span class="stat-number">${writingAnalytics.currentStreak}</span>
                <div class="stat-label">Current Streak</div>
            </div>
            <div class="stat-item">
                <span class="stat-number">${writingAnalytics.longestStreak}</span>
                <div class="stat-label">Longest Streak</div>
            </div>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">😊 Mood Analysis</h2>
        <div class="stat-grid">
            <div class="stat-item">
                <span class="stat-number">${moodAnalytics.happyDaysPercentage}%</span>
                <div class="stat-label">Happy Days</div>
            </div>
        </div>
        ${Object.entries(moodAnalytics.moodDistribution)
          .map(([mood, count]) => {
            const percentage = entries.length > 0 ? Math.round((count / entries.length) * 100) : 0;
            const moodEmojis: Record<string, string> = {
              excited: '🤩', happy: '😊', content: '😌', neutral: '😐',
              sad: '😢', anxious: '😰', angry: '😠', frustrated: '😤'
            };
            return `
            <div class="mood-bar">
                <div class="mood-label">${moodEmojis[mood] || '😐'} ${mood}</div>
                <div class="mood-progress">
                    <div class="mood-fill" style="width: ${percentage}%; background: #8B5A3C;"></div>
                </div>
                <div class="mood-percentage">${percentage}%</div>
            </div>`;
          }).join('')}
    </div>

    <div class="section">
        <h2 class="section-title">⏰ Writing Patterns</h2>
        <div class="stat-grid">
            <div class="stat-item">
                <span class="stat-number">${timeAnalytics.peakWritingHour}:00</span>
                <div class="stat-label">Peak Hour</div>
            </div>
            <div class="stat-item">
                <span class="stat-number">${timeAnalytics.mostActiveWritingDay}</span>
                <div class="stat-label">Most Active Day</div>
            </div>
        </div>
    </div>

    <div class="section">
        <h2 class="section-title">🏆 Achievements (${unlockedAchievements.length}/${achievements.length})</h2>
        ${unlockedAchievements.map(achievement => `
            <div class="achievement">
                <div class="achievement-emoji">${achievement.emoji}</div>
                <div class="achievement-info">
                    <div class="achievement-title">${achievement.title}</div>
                    <div class="achievement-desc">${achievement.description}</div>
                </div>
            </div>
        `).join('')}
    </div>

    <div class="section">
        <h2 class="section-title">💡 Personal Insights</h2>
        ${insights.writingPatterns.concat(insights.moodInsights).map(insight => `
            <div class="insight">${insight}</div>
        `).join('')}
        
        ${insights.recommendations.length > 0 ? `
            <h3 style="color: #8B5A3C; margin-top: 20px;">Recommendations</h3>
            ${insights.recommendations.map(rec => `
                <div class="insight">💡 ${rec}</div>
            `).join('')}
        ` : ''}
    </div>

    <div class="footer">
        <p>Generated by Journal App Analytics</p>
        <p>This report is based on your personal journaling data and is private to you.</p>
    </div>
</body>
</html>`;
  }

  // Export entries as JSON
  static async exportAsJSON(entries: JournalEntry[], options: ExportOptions): Promise<string> {
    let filteredEntries = entries;
    
    // Apply date range filter if specified
    if (options.dateRange) {
      filteredEntries = entries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= options.dateRange!.start && entryDate <= options.dateRange!.end;
      });
    }

    const exportData: any = {
      metadata: {
        exportDate: new Date().toISOString(),
        totalEntries: filteredEntries.length,
        dateRange: options.dateRange ? {
          start: options.dateRange.start.toISOString(),
          end: options.dateRange.end.toISOString(),
        } : null,
      },
      entries: filteredEntries,
    };

    if (options.includeAnalytics) {
      exportData.analytics = {
        writing: AnalyticsService.calculateWritingAnalytics(filteredEntries),
        mood: AnalyticsService.calculateMoodAnalytics(filteredEntries),
        time: AnalyticsService.calculateTimeAnalytics(filteredEntries),
        insights: AnalyticsService.generateInsights(filteredEntries),
      };
    }

    if (options.includeAchievements) {
      exportData.achievements = AchievementService.calculateAchievements(filteredEntries);
    }

    return JSON.stringify(exportData, null, 2);
  }

  // Export entries as plain text
  static async exportAsText(entries: JournalEntry[], options: ExportOptions): Promise<string> {
    let filteredEntries = entries;
    
    if (options.dateRange) {
      filteredEntries = entries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= options.dateRange!.start && entryDate <= options.dateRange!.end;
      });
    }

    const header = `Journal Export - ${new Date().toLocaleDateString()}
Total Entries: ${filteredEntries.length}
${options.dateRange ? 
  `Date Range: ${this.formatDate(options.dateRange.start)} to ${this.formatDate(options.dateRange.end)}` 
  : 'All entries included'}

${'='.repeat(80)}

`;

    const entriesText = filteredEntries
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(entry => {
        const date = new Date(entry.date);
        const createdAt = new Date(entry.createdAt);
        
        return `Date: ${this.formatDate(date)}
Time: ${this.formatTime(createdAt)}
Mood: ${entry.mood}
${entry.tags && entry.tags.length > 0 ? `Tags: ${entry.tags.join(', ')}\n` : ''}
Content:
${entry.content}

${'-'.repeat(40)}

`;
      }).join('');

    let analyticsText = '';
    if (options.includeAnalytics) {
      const analytics = AnalyticsService.calculateWritingAnalytics(filteredEntries);
      const moodAnalytics = AnalyticsService.calculateMoodAnalytics(filteredEntries);
      
      analyticsText = `

${'='.repeat(80)}
ANALYTICS SUMMARY
${'='.repeat(80)}

Writing Statistics:
- Total Entries: ${analytics.totalEntries}
- Total Words: ${analytics.totalWords.toLocaleString()}
- Average Words per Entry: ${analytics.averageWordsPerEntry}
- Current Streak: ${analytics.currentStreak} days
- Longest Streak: ${analytics.longestStreak} days

Mood Distribution:
${Object.entries(moodAnalytics.moodDistribution)
  .map(([mood, count]) => `- ${mood}: ${count} entries (${Math.round((count / filteredEntries.length) * 100)}%)`)
  .join('\n')}

Happy Days Percentage: ${moodAnalytics.happyDaysPercentage}%

`;
    }

    return header + entriesText + analyticsText;
  }

  // Export entries as CSV
  static async exportAsCSV(entries: JournalEntry[], options: ExportOptions): Promise<string> {
    let filteredEntries = entries;
    
    if (options.dateRange) {
      filteredEntries = entries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= options.dateRange!.start && entryDate <= options.dateRange!.end;
      });
    }

    const headers = ['Date', 'Time', 'Mood', 'Word Count', 'Tags', 'Content'];
    
    const csvRows = [
      headers.join(','),
      ...filteredEntries.map(entry => {
        const date = new Date(entry.date);
        const createdAt = new Date(entry.createdAt);
        const wordCount = entry.content.split(' ').filter(word => word.length > 0).length;
        const tags = entry.tags ? entry.tags.join(';') : '';
        
        // Escape quotes and commas in content
        const escapedContent = `"${entry.content.replace(/"/g, '""')}"`;
        
        return [
          this.formatDate(date),
          this.formatTime(createdAt),
          entry.mood,
          wordCount,
          `"${tags}"`,
          escapedContent
        ].join(',');
      })
    ];

    return csvRows.join('\n');
  }

  // Main export function
  static async exportData(
    entries: JournalEntry[], 
    options: ExportOptions
  ): Promise<{ uri: string; filename: string }> {
    let content: string;
    let filename: string;
    let mimeType: string;

    const timestamp = getTodayDateString();
    
    switch (options.format) {
      case 'json':
        content = await this.exportAsJSON(entries, options);
        filename = `journal-export-${timestamp}.json`;
        mimeType = 'application/json';
        break;
      
      case 'txt':
        content = await this.exportAsText(entries, options);
        filename = `journal-export-${timestamp}.txt`;
        mimeType = 'text/plain';
        break;
        
      case 'csv':
        content = await this.exportAsCSV(entries, options);
        filename = `journal-export-${timestamp}.csv`;
        mimeType = 'text/csv';
        break;
        
      case 'pdf':
        // For PDF, we'll generate HTML and let the system handle it
        content = await this.generateAnalyticsReport(entries);
        filename = `journal-analytics-${timestamp}.html`;
        mimeType = 'text/html';
        break;
        
      default:
        throw new Error(`Unsupported export format: ${options.format}`);
    }

    // Write file to temporary directory
    const fileUri = FileSystem.documentDirectory + filename;
    await FileSystem.writeAsStringAsync(fileUri, content, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    return { uri: fileUri, filename };
  }

  // Share exported file
  static async shareExport(uri: string, filename: string): Promise<void> {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        dialogTitle: 'Share Journal Export',
        UTI: filename.endsWith('.json') ? 'public.json' : 
             filename.endsWith('.csv') ? 'public.comma-separated-values-text' :
             filename.endsWith('.html') ? 'public.html' :
             'public.plain-text',
      });
    } else {
      throw new Error('Sharing is not available on this device');
    }
  }
}

// Export format utilities
export const EXPORT_FORMATS = [
  {
    key: 'pdf' as const,
    label: 'Analytics Report (HTML)',
    description: 'Beautiful analytics report with charts and insights',
    icon: '📊',
    premium: true,
  },
  {
    key: 'json' as const,
    label: 'JSON Data',
    description: 'Complete data export with analytics (developer-friendly)',
    icon: '💾',
    premium: true,
  },
  {
    key: 'txt' as const,
    label: 'Text Document',
    description: 'Simple text format, easy to read',
    icon: '📝',
    premium: false,
  },
  {
    key: 'csv' as const,
    label: 'Spreadsheet (CSV)',
    description: 'Import into Excel or Google Sheets',
    icon: '📊',
    premium: true,
  },
] as const;
