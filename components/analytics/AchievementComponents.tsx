import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Achievement, Badge } from '@/services/AchievementService';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProgressRing } from './Charts';

interface AchievementCardProps {
  achievement: Achievement;
}

export const AchievementCard: React.FC<AchievementCardProps> = ({ achievement }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const getRarityColor = (rarity: Achievement['rarity']) => {
    switch (rarity) {
      case 'common': return colors.tint;
      case 'rare': return '#3B82F6';
      case 'epic': return '#8B5CF6';
      case 'legendary': return '#F59E0B';
      default: return colors.muted;
    }
  };

  const getRarityLabel = (rarity: Achievement['rarity']) => {
    switch (rarity) {
      case 'common': return 'Common';
      case 'rare': return 'Rare';
      case 'epic': return 'Epic';
      case 'legendary': return 'Legendary';
      default: return '';
    }
  };

  return (
    <View style={[
      styles.achievementCard, 
      { 
        backgroundColor: colors.cardBackground, 
        borderColor: achievement.isUnlocked ? getRarityColor(achievement.rarity) : colors.border,
        opacity: achievement.isUnlocked ? 1 : 0.7
      }
    ]}>
      <View style={styles.achievementHeader}>
        <Text style={styles.achievementEmoji}>{achievement.emoji}</Text>
        <View style={styles.achievementInfo}>
          <Text style={[styles.achievementTitle, { color: colors.text }]}>
            {achievement.title}
          </Text>
          <Text style={[styles.achievementDescription, { color: colors.muted }]}>
            {achievement.description}
          </Text>
          <Text style={[styles.achievementRarity, { color: getRarityColor(achievement.rarity) }]}>
            {getRarityLabel(achievement.rarity)}
          </Text>
        </View>
        {!achievement.isUnlocked && (
          <View style={styles.progressContainer}>
            <ProgressRing
              progress={achievement.progress}
              size={40}
              color={getRarityColor(achievement.rarity)}
              backgroundColor={colors.border}
            >
              <Text style={[styles.progressText, { color: colors.text }]}>
                {Math.round(achievement.progress)}%
              </Text>
            </ProgressRing>
          </View>
        )}
        {achievement.isUnlocked && (
          <View style={[styles.unlockedBadge, { backgroundColor: getRarityColor(achievement.rarity) }]}>
            <Text style={styles.unlockedText}>✓</Text>
          </View>
        )}
      </View>
      
      <View style={styles.achievementProgress}>
        <Text style={[styles.progressLabel, { color: colors.muted }]}>
          {achievement.currentValue} / {achievement.targetValue}
        </Text>
        <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
          <View 
            style={[
              styles.progressBarFill,
              { 
                width: `${achievement.progress}%`,
                backgroundColor: getRarityColor(achievement.rarity)
              }
            ]}
          />
        </View>
      </View>
    </View>
  );
};

interface BadgeDisplayProps {
  badges: Badge[];
  title: string;
}

export const BadgeDisplay: React.FC<BadgeDisplayProps> = ({ badges, title }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  if (badges.length === 0) return null;

  return (
    <View style={[styles.badgeSection, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
      <Text style={[styles.badgeTitle, { color: colors.text }]}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.badgeScroll}>
        {badges.map((badge) => (
          <View key={badge.id} style={[styles.badge, { borderColor: badge.color }]}>
            <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
            <Text style={[styles.badgeName, { color: colors.text }]}>{badge.name}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

interface AchievementCategoryProps {
  title: string;
  achievements: Achievement[];
  expanded?: boolean;
}

export const AchievementCategory: React.FC<AchievementCategoryProps> = ({ 
  title, 
  achievements, 
  expanded = false 
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const unlockedCount = achievements.filter(a => a.isUnlocked).length;
  const totalCount = achievements.length;

  return (
    <View style={[styles.categorySection, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
      <View style={styles.categoryHeader}>
        <Text style={[styles.categoryTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.categoryProgress, { color: colors.tint }]}>
          {unlockedCount}/{totalCount}
        </Text>
      </View>
      
      <View style={[styles.categoryProgressBar, { backgroundColor: colors.border }]}>
        <View 
          style={[
            styles.categoryProgressFill,
            { 
              width: `${(unlockedCount / totalCount) * 100}%`,
              backgroundColor: colors.tint
            }
          ]}
        />
      </View>

      {expanded && (
        <View style={styles.achievementsList}>
          {achievements.map((achievement) => (
            <AchievementCard key={achievement.id} achievement={achievement} />
          ))}
        </View>
      )}
    </View>
  );
};

interface AchievementSummaryProps {
  achievements: Achievement[];
}

export const AchievementSummary: React.FC<AchievementSummaryProps> = ({ achievements }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const totalUnlocked = achievements.filter(a => a.isUnlocked).length;
  const totalAchievements = achievements.length;
  const completionPercentage = Math.round((totalUnlocked / totalAchievements) * 100);

  const rarityStats = achievements.reduce((acc, achievement) => {
    if (achievement.isUnlocked) {
      acc[achievement.rarity] = (acc[achievement.rarity] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  return (
    <View style={[styles.summaryCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
      <Text style={[styles.summaryTitle, { color: colors.text }]}>Achievement Progress</Text>
      
      <View style={styles.summaryStats}>
        <View style={styles.summaryMainStat}>
          <ProgressRing
            progress={completionPercentage}
            size={80}
            color={colors.tint}
            backgroundColor={colors.border}
          >
            <Text style={[styles.summaryPercentage, { color: colors.tint }]}>
              {completionPercentage}%
            </Text>
          </ProgressRing>
          <Text style={[styles.summaryLabel, { color: colors.text }]}>
            {totalUnlocked} of {totalAchievements} unlocked
          </Text>
        </View>

        <View style={styles.rarityBreakdown}>
          {Object.entries(rarityStats).map(([rarity, count]) => (
            <View key={rarity} style={styles.rarityItem}>
              <View style={[
                styles.rarityDot, 
                { backgroundColor: getRarityColor(rarity as Achievement['rarity']) }
              ]} />
              <Text style={[styles.rarityText, { color: colors.text }]}>
                {count} {rarity}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const getRarityColor = (rarity: Achievement['rarity']) => {
  switch (rarity) {
    case 'common': return '#8B5A3C';
    case 'rare': return '#3B82F6';
    case 'epic': return '#8B5CF6';
    case 'legendary': return '#F59E0B';
    default: return '#6B7280';
  }
};

const styles = StyleSheet.create({
  achievementCard: {
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  achievementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  achievementEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    fontFamily: 'CourierPrime',
  },
  achievementDescription: {
    fontSize: 13,
    marginBottom: 4,
    fontFamily: 'CourierPrime',
  },
  achievementRarity: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    fontFamily: 'CourierPrime',
  },
  progressContainer: {
    marginLeft: 8,
  },
  progressText: {
    fontSize: 9,
    fontWeight: 'bold',
    fontFamily: 'CourierPrime',
  },
  unlockedBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  unlockedText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  achievementProgress: {
    marginTop: 8,
  },
  progressLabel: {
    fontSize: 12,
    marginBottom: 4,
    fontFamily: 'CourierPrime',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  badgeSection: {
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
  },
  badgeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    fontFamily: 'CourierPrime',
  },
  badgeScroll: {
    flexDirection: 'row',
  },
  badge: {
    alignItems: 'center',
    marginRight: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    minWidth: 80,
  },
  badgeEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  badgeName: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    fontFamily: 'CourierPrime',
  },
  categorySection: {
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'CourierPrime',
  },
  categoryProgress: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'CourierPrime',
  },
  categoryProgressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  categoryProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  achievementsList: {
    gap: 8,
  },
  summaryCard: {
    borderRadius: 12,
    padding: 20,
    marginVertical: 8,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  summaryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: 'CourierPrime',
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryMainStat: {
    alignItems: 'center',
  },
  summaryPercentage: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'CourierPrime',
  },
  summaryLabel: {
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
    fontFamily: 'CourierPrime',
  },
  rarityBreakdown: {
    gap: 8,
  },
  rarityItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rarityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  rarityText: {
    fontSize: 12,
    fontFamily: 'CourierPrime',
  },
});
