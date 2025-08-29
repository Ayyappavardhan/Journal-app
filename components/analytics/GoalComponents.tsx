import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Goal, GoalService, GoalTemplate } from '@/services/GoalService';
import { JournalEntry } from '@/types/journal';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface GoalProgressBarProps {
  goal: Goal;
}

const GoalProgressBar: React.FC<GoalProgressBarProps> = ({ goal }) => {
  const progress = GoalService.getProgressPercentage(goal);
  const status = GoalService.getGoalStatus(goal);
  
  const getStatusColor = () => {
    switch (status) {
      case 'completed': return '#22C55E';
      case 'overdue': return '#EF4444';
      case 'paused': return '#6B7280';
      default: return goal.color;
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'completed': return '✅';
      case 'overdue': return '⚠️';
      case 'paused': return '⏸️';
      default: return '🎯';
    }
  };

  return (
    <View style={{
      backgroundColor: 'rgba(139, 92, 60, 0.1)',
      borderRadius: 12,
      padding: 16,
      marginVertical: 8,
      borderWidth: 2,
      borderColor: status === 'completed' ? '#22C55E' : 'rgba(139, 92, 60, 0.2)'
    }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
            <Text style={{ fontSize: 20, marginRight: 8 }}>{getStatusIcon()}</Text>
            <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 16, fontWeight: 'bold', flex: 1 }}>
              {goal.title}
            </ThemedText>
            <View style={{
              backgroundColor: getStatusColor(),
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: 12
            }}>
              <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>
                {status.toUpperCase()}
              </Text>
            </View>
          </View>
          <ThemedText style={{ 
            fontFamily: 'CourierPrime', 
            fontSize: 12, 
            opacity: 0.7,
            marginBottom: 4
          }}>
            {goal.description}
          </ThemedText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
            <View style={{
              backgroundColor: 'rgba(139, 92, 60, 0.2)',
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 8,
              marginRight: 6,
              marginBottom: 4
            }}>
              <ThemedText style={{ fontSize: 10, fontFamily: 'CourierPrime' }}>
                {goal.category}
              </ThemedText>
            </View>
            <View style={{
              backgroundColor: getDifficultyColor(goal.difficulty),
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 8,
              marginRight: 6,
              marginBottom: 4
            }}>
              <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>
                {goal.difficulty.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Progress */}
      <View style={{ marginBottom: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
          <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 12, fontWeight: 'bold' }}>
            Progress
          </ThemedText>
          <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 12 }}>
            {goal.current} / {goal.target} {goal.unit}
          </ThemedText>
        </View>
        
        <View style={{
          height: 8,
          backgroundColor: 'rgba(139, 92, 60, 0.2)',
          borderRadius: 4,
          overflow: 'hidden'
        }}>
          <View style={{
            height: '100%',
            width: `${progress}%`,
            backgroundColor: getStatusColor(),
            borderRadius: 4
          }} />
        </View>
        
        <ThemedText style={{
          fontFamily: 'CourierPrime',
          fontSize: 11,
          textAlign: 'center',
          marginTop: 4,
          fontWeight: 'bold',
          color: getStatusColor()
        }}>
          {progress.toFixed(1)}% Complete
        </ThemedText>
      </View>

      {/* Timeline Info */}
      {(goal.endDate || goal.timeframe !== 'ongoing') && (
        <View style={{ 
          flexDirection: 'row', 
          justifyContent: 'space-between', 
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: 'rgba(139, 92, 60, 0.2)'
        }}>
          <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 11, opacity: 0.7 }}>
            Started: {goal.startDate.toLocaleDateString()}
          </ThemedText>
          {goal.endDate && (
            <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 11, opacity: 0.7 }}>
              {status === 'completed' ? 'Completed' : 'Due'}: {goal.endDate.toLocaleDateString()}
            </ThemedText>
          )}
        </View>
      )}
    </View>
  );
};

const getDifficultyColor = (difficulty: Goal['difficulty']): string => {
  switch (difficulty) {
    case 'easy': return '#22C55E';
    case 'medium': return '#F59E0B';
    case 'hard': return '#EF4444';
    case 'expert': return '#8B5CF6';
    default: return '#6B7280';
  }
};

interface GoalTemplateCardProps {
  template: GoalTemplate;
  onSelect: (template: GoalTemplate) => void;
}

const GoalTemplateCard: React.FC<GoalTemplateCardProps> = ({ template, onSelect }) => {
  return (
    <TouchableOpacity
      style={{
        backgroundColor: 'rgba(139, 92, 60, 0.1)',
        borderRadius: 12,
        padding: 16,
        marginVertical: 6,
        borderWidth: 1,
        borderColor: 'rgba(139, 92, 60, 0.2)'
      }}
      onPress={() => onSelect(template)}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 }}>
        <Text style={{ fontSize: 24, marginRight: 12 }}>{template.icon}</Text>
        <View style={{ flex: 1 }}>
          <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 16, fontWeight: 'bold', marginBottom: 4 }}>
            {template.title}
          </ThemedText>
          <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 12, opacity: 0.7, marginBottom: 8 }}>
            {template.description}
          </ThemedText>
          
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
            <View style={{
              backgroundColor: template.color,
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: 12,
              marginRight: 6,
              marginBottom: 4
            }}>
              <Text style={{ color: 'white', fontSize: 11, fontWeight: 'bold' }}>
                {template.suggestedTarget} {template.unit}
              </Text>
            </View>
            <View style={{
              backgroundColor: getDifficultyColor(template.difficulty),
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 8,
              marginRight: 6,
              marginBottom: 4
            }}>
              <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>
                {template.difficulty.toUpperCase()}
              </Text>
            </View>
            <View style={{
              backgroundColor: 'rgba(139, 92, 60, 0.2)',
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 8,
              marginBottom: 4
            }}>
              <ThemedText style={{ fontSize: 10, fontFamily: 'CourierPrime' }}>
                {template.category}
              </ThemedText>
            </View>
          </View>

          <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 11, fontStyle: 'italic', opacity: 0.6 }}>
            {template.timeframe} goal
          </ThemedText>
        </View>
      </View>
    </TouchableOpacity>
  );
};

interface CreateGoalModalProps {
  visible: boolean;
  onClose: () => void;
  onCreateGoal: (goal: Goal) => void;
  template?: GoalTemplate;
}

const CreateGoalModal: React.FC<CreateGoalModalProps> = ({ visible, onClose, onCreateGoal, template }) => {
  const [customTarget, setCustomTarget] = useState<string>(template?.suggestedTarget?.toString() || '');

  useEffect(() => {
    if (template) {
      setCustomTarget(template.suggestedTarget.toString());
    }
  }, [template]);

  const handleCreate = () => {
    if (!template) return;
    
    const target = parseInt(customTarget);
    if (isNaN(target) || target <= 0) {
      Alert.alert('Invalid Target', 'Please enter a valid positive number');
      return;
    }

    const goal = GoalService.createGoalFromTemplate(template, target);
    onCreateGoal(goal);
    onClose();
    setCustomTarget('');
  };

  if (!template) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={{ 
        flex: 1, 
        backgroundColor: 'rgba(0,0,0,0.5)', 
        justifyContent: 'center', 
        padding: 20 
      }}>
        <ThemedView style={{
          backgroundColor: '#F5F5DC',
          borderRadius: 16,
          padding: 24,
          maxHeight: '80%'
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ fontSize: 24, marginRight: 12 }}>{template.icon}</Text>
            <ThemedText style={{ 
              fontFamily: 'CourierPrime', 
              fontSize: 18, 
              fontWeight: 'bold',
              flex: 1
            }}>
              Create Goal
            </ThemedText>
            <TouchableOpacity onPress={onClose}>
              <ThemedText style={{ fontSize: 18, color: '#8B5A3C' }}>✕</ThemedText>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: 300 }}>
            <ThemedText style={{ 
              fontFamily: 'CourierPrime', 
              fontSize: 16, 
              fontWeight: 'bold',
              marginBottom: 4
            }}>
              {template.title}
            </ThemedText>
            
            <ThemedText style={{ 
              fontFamily: 'CourierPrime', 
              fontSize: 12, 
              opacity: 0.7,
              marginBottom: 16
            }}>
              {template.description}
            </ThemedText>

            <View style={{ marginBottom: 16 }}>
              <ThemedText style={{ 
                fontFamily: 'CourierPrime', 
                fontSize: 14, 
                fontWeight: 'bold',
                marginBottom: 8
              }}>
                Target
              </ThemedText>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: '#8B5A3C',
                  borderRadius: 8,
                  padding: 12,
                  fontFamily: 'CourierPrime',
                  fontSize: 16,
                  backgroundColor: 'white'
                }}
                value={customTarget}
                onChangeText={setCustomTarget}
                placeholder={`Enter target ${template.unit}`}
                keyboardType="numeric"
              />
              <ThemedText style={{ 
                fontFamily: 'CourierPrime', 
                fontSize: 11, 
                opacity: 0.6,
                marginTop: 4
              }}>
                Suggested: {template.suggestedTarget} {template.unit}
              </ThemedText>
            </View>

            <View style={{ marginBottom: 16 }}>
              <ThemedText style={{ 
                fontFamily: 'CourierPrime', 
                fontSize: 14, 
                fontWeight: 'bold',
                marginBottom: 8
              }}>
                Tips for Success
              </ThemedText>
              {template.tips.map((tip, index) => (
                <View key={index} style={{ flexDirection: 'row', marginBottom: 4 }}>
                  <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 12, marginRight: 4 }}>•</ThemedText>
                  <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 12, flex: 1, opacity: 0.7 }}>
                    {tip}
                  </ThemedText>
                </View>
              ))}
            </View>
          </ScrollView>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
            <TouchableOpacity
              style={{
                backgroundColor: 'rgba(139, 92, 60, 0.2)',
                paddingHorizontal: 24,
                paddingVertical: 12,
                borderRadius: 8,
                flex: 1,
                marginRight: 8
              }}
              onPress={onClose}
            >
              <ThemedText style={{ 
                fontFamily: 'CourierPrime', 
                textAlign: 'center',
                fontWeight: 'bold'
              }}>
                Cancel
              </ThemedText>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={{
                backgroundColor: '#8B5A3C',
                paddingHorizontal: 24,
                paddingVertical: 12,
                borderRadius: 8,
                flex: 1,
                marginLeft: 8
              }}
              onPress={handleCreate}
            >
              <Text style={{ 
                color: 'white', 
                fontFamily: 'CourierPrime', 
                textAlign: 'center',
                fontWeight: 'bold'
              }}>
                Create Goal
              </Text>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </View>
    </Modal>
  );
};

interface GoalDashboardProps {
  goals: Goal[];
  entries: JournalEntry[];
  onUpdateGoals: (goals: Goal[]) => void;
}

export const GoalDashboard: React.FC<GoalDashboardProps> = ({ goals, entries, onUpdateGoals }) => {
  const [showTemplates, setShowTemplates] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Goal['category'] | 'all'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<GoalTemplate | undefined>();

  const activeGoals = GoalService.getActiveGoals(goals);
  const completedGoals = GoalService.getCompletedGoals(goals);

  const filteredGoals = selectedCategory === 'all' 
    ? activeGoals 
    : GoalService.getGoalsByCategory(activeGoals, selectedCategory);

  const categories: ({ key: Goal['category'] | 'all'; label: string; icon: string })[] = [
    { key: 'all', label: 'All Goals', icon: '🎯' },
    { key: 'consistency', label: 'Consistency', icon: '📅' },
    { key: 'volume', label: 'Volume', icon: '📝' },
    { key: 'wellness', label: 'Wellness', icon: '😊' },
    { key: 'quality', label: 'Quality', icon: '✨' },
  ];

  const handleCreateGoal = (goal: Goal) => {
    const updatedGoals = [...goals, goal];
    onUpdateGoals(updatedGoals);
  };

  const handleTemplateSelect = (template: GoalTemplate) => {
    setSelectedTemplate(template);
    setShowCreateModal(true);
    setShowTemplates(false);
  };

  return (
    <View>
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 20, fontWeight: 'bold' }}>
          Your Goals
        </ThemedText>
        <TouchableOpacity
          style={{
            backgroundColor: '#8B5A3C',
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 8
          }}
          onPress={() => setShowTemplates(true)}
        >
          <Text style={{ color: 'white', fontFamily: 'CourierPrime', fontWeight: 'bold' }}>
            + Add Goal
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={{
        flexDirection: 'row',
        backgroundColor: 'rgba(139, 92, 60, 0.1)',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16
      }}>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 24, fontWeight: 'bold', color: '#8B5A3C' }}>
            {activeGoals.length}
          </ThemedText>
          <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 12, opacity: 0.7 }}>
            Active Goals
          </ThemedText>
        </View>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 24, fontWeight: 'bold', color: '#22C55E' }}>
            {completedGoals.length}
          </ThemedText>
          <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 12, opacity: 0.7 }}>
            Completed
          </ThemedText>
        </View>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 24, fontWeight: 'bold', color: '#F59E0B' }}>
            {activeGoals.length > 0 ? Math.round(activeGoals.reduce((sum, goal) => sum + GoalService.getProgressPercentage(goal), 0) / activeGoals.length) : 0}%
          </ThemedText>
          <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 12, opacity: 0.7 }}>
            Avg Progress
          </ThemedText>
        </View>
      </View>

      {/* Category Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
        <View style={{ flexDirection: 'row', paddingHorizontal: 4 }}>
          {categories.map(category => (
            <TouchableOpacity
              key={category.key}
              style={{
                backgroundColor: selectedCategory === category.key ? '#8B5A3C' : 'rgba(139, 92, 60, 0.2)',
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 20,
                marginRight: 8,
                flexDirection: 'row',
                alignItems: 'center'
              }}
              onPress={() => setSelectedCategory(category.key)}
            >
              <Text style={{ fontSize: 14, marginRight: 4 }}>{category.icon}</Text>
              <Text style={{
                color: selectedCategory === category.key ? 'white' : '#8B5A3C',
                fontFamily: 'CourierPrime',
                fontSize: 12,
                fontWeight: 'bold'
              }}>
                {category.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Goals List */}
      {filteredGoals.length === 0 ? (
        <View style={{ alignItems: 'center', padding: 32 }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🎯</Text>
          <ThemedText style={{ 
            fontFamily: 'CourierPrime', 
            fontSize: 16, 
            textAlign: 'center',
            opacity: 0.7
          }}>
            {selectedCategory === 'all' ? 'No active goals yet!' : `No ${selectedCategory} goals yet!`}
          </ThemedText>
          <ThemedText style={{ 
            fontFamily: 'CourierPrime', 
            fontSize: 12, 
            textAlign: 'center',
            opacity: 0.5,
            marginTop: 8
          }}>
            Tap &quot;Add Goal&quot; to create your first goal
          </ThemedText>
        </View>
      ) : (
        <View>
          {filteredGoals.map(goal => (
            <GoalProgressBar key={goal.id} goal={goal} />
          ))}
        </View>
      )}

      {/* Templates Modal */}
      <Modal visible={showTemplates} animationType="slide">
        <ThemedView style={{ flex: 1, backgroundColor: '#F5F5DC' }}>
          <View style={{ 
            flexDirection: 'row', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            padding: 16,
            paddingTop: 50
          }}>
            <ThemedText style={{ fontFamily: 'CourierPrime', fontSize: 20, fontWeight: 'bold' }}>
              Choose a Goal
            </ThemedText>
            <TouchableOpacity onPress={() => setShowTemplates(false)}>
              <ThemedText style={{ fontSize: 18, color: '#8B5A3C' }}>✕</ThemedText>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ flex: 1, padding: 16 }}>
            {GoalService.getGoalTemplates().map(template => (
              <GoalTemplateCard 
                key={template.id} 
                template={template} 
                onSelect={handleTemplateSelect}
              />
            ))}
          </ScrollView>
        </ThemedView>
      </Modal>

      {/* Create Goal Modal */}
      <CreateGoalModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateGoal={handleCreateGoal}
        template={selectedTemplate}
      />
    </View>
  );
};
