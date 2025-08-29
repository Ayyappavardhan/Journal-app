import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface ProgressRingProps {
  progress: number; // 0-100
  size: number;
  color: string;
  backgroundColor: string;
  children?: React.ReactNode;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({ 
  progress, 
  size, 
  color, 
  backgroundColor, 
  children 
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  // Create segments for progress ring effect
  const segments = [];
  const segmentCount = 20;
  const filledSegments = Math.floor((progress / 100) * segmentCount);
  
  for (let i = 0; i < segmentCount; i++) {
    const isActive = i < filledSegments;
    segments.push(
      <View 
        key={i}
        style={[
          styles.segment,
          {
            backgroundColor: isActive ? color : backgroundColor,
            width: 4,
            height: size * 0.1,
          }
        ]} 
      />
    );
  }

  return (
    <View style={[styles.progressRing, { width: size, height: size }]}>
      <View style={[styles.progressBackground, { 
        width: size - 10, 
        height: size - 10, 
        borderRadius: (size - 10) / 2,
        backgroundColor: colors.cardBackground 
      }]}>
        {children}
      </View>
      <View style={styles.segmentsContainer}>
        {segments}
      </View>
    </View>
  );
};

interface BarChartData {
  label: string;
  value: number;
  color: string;
}

interface BarChartProps {
  data: BarChartData[];
  height: number;
  maxValue?: number;
  showValues?: boolean;
}

export const BarChart: React.FC<BarChartProps> = ({ 
  data, 
  height, 
  maxValue, 
  showValues = false 
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const max = maxValue || Math.max(...data.map(d => d.value));
  
  return (
    <View style={styles.barChart}>
      <View style={[styles.barContainer, { height }]}>
        {data.map((item, index) => {
          const barHeight = max > 0 ? (item.value / max) * (height - 30) : 0;
          return (
            <View key={index} style={styles.barWrapper}>
              <View style={styles.barColumn}>
                {showValues && item.value > 0 && (
                  <Text style={[styles.barValue, { color: colors.text }]}>
                    {item.value}
                  </Text>
                )}
                <View 
                  style={[
                    styles.bar,
                    { 
                      height: barHeight,
                      backgroundColor: item.color,
                      marginTop: height - barHeight - 20
                    }
                  ]} 
                />
              </View>
              <Text style={[styles.barLabel, { color: colors.text }]}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

interface LineChartData {
  x: string;
  y: number;
}

interface LineChartProps {
  data: LineChartData[];
  height: number;
  color: string;
}

export const LineChart: React.FC<LineChartProps> = ({ data, height, color }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  if (data.length === 0) return null;
  
  const maxValue = Math.max(...data.map(d => d.y));
  const minValue = Math.min(...data.map(d => d.y));
  const range = maxValue - minValue || 1;
  
  return (
    <View style={styles.lineChart}>
      <View style={[styles.lineContainer, { height }]}>
        {data.map((point, index) => {
          const normalizedY = ((point.y - minValue) / range) * (height - 40);
          const yPosition = height - normalizedY - 30;
          
          return (
            <View key={index} style={styles.linePointWrapper}>
              <View style={styles.linePoint}>
                <View 
                  style={[
                    styles.point,
                    { 
                      backgroundColor: color,
                      top: yPosition
                    }
                  ]} 
                />
                <Text style={[styles.pointValue, { color: colors.text, top: yPosition - 20 }]}>
                  {point.y}
                </Text>
              </View>
              <Text style={[styles.lineLabel, { color: colors.text }]}>
                {point.x}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

interface DonutChartData {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutChartData[];
  size: number;
  showLabels?: boolean;
}

export const DonutChart: React.FC<DonutChartProps> = ({ 
  data, 
  size, 
  showLabels = false 
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  return (
    <View style={styles.donutChart}>
      <View style={[styles.donutContainer, { width: size, height: size }]}>
        {/* Simple representation using bars */}
        <View style={styles.donutBars}>
          {data.map((item, index) => {
            const percentage = total > 0 ? (item.value / total) * 100 : 0;
            const barWidth = (percentage / 100) * (size - 40);
            
            return (
              <View key={index} style={styles.donutBarWrapper}>
                <View 
                  style={[
                    styles.donutBar,
                    { 
                      width: barWidth,
                      backgroundColor: item.color,
                      height: 8
                    }
                  ]} 
                />
                {showLabels && (
                  <View style={styles.donutLabelContainer}>
                    <View style={[styles.colorIndicator, { backgroundColor: item.color }]} />
                    <Text style={[styles.donutLabel, { color: colors.text }]}>
                      {item.label}: {percentage.toFixed(1)}%
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Progress Ring Styles
  progressRing: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  progressBackground: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
  },
  segmentsContainer: {
    position: 'absolute',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
    height: '100%',
    borderRadius: 1000,
  },
  segment: {
    borderRadius: 2,
  },
  
  // Bar Chart Styles
  barChart: {
    marginVertical: 10,
  },
  barContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
  },
  bar: {
    width: '80%',
    borderRadius: 3,
    minHeight: 2,
  },
  barValue: {
    fontSize: 10,
    marginBottom: 2,
    fontFamily: 'CourierPrime',
  },
  barLabel: {
    fontSize: 10,
    marginTop: 5,
    textAlign: 'center',
    fontFamily: 'CourierPrime',
  },
  
  // Line Chart Styles
  lineChart: {
    marginVertical: 10,
  },
  lineContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    position: 'relative',
  },
  linePointWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  linePoint: {
    position: 'relative',
    flex: 1,
    alignItems: 'center',
  },
  point: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: 'absolute',
  },
  pointValue: {
    fontSize: 10,
    position: 'absolute',
    fontFamily: 'CourierPrime',
  },
  lineLabel: {
    fontSize: 10,
    marginTop: 5,
    fontFamily: 'CourierPrime',
  },
  
  // Donut Chart Styles
  donutChart: {
    marginVertical: 10,
  },
  donutContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  donutBars: {
    width: '100%',
    gap: 8,
  },
  donutBarWrapper: {
    alignItems: 'flex-start',
  },
  donutBar: {
    borderRadius: 4,
    marginBottom: 4,
  },
  donutLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  colorIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  donutLabel: {
    fontSize: 11,
    fontFamily: 'CourierPrime',
  },
});
