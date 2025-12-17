import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Calendar from '../components/Calendar';
import WorkoutCircle from '../components/WorkoutCircle';
import { useDailyRollover } from '../hooks/useDailyRollover';

export default function HomeScreen() {
  useDailyRollover();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <View style={styles.calendarSection}>
          <Calendar />
        </View>
        <View style={styles.circleSection}>
          <WorkoutCircle />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  content: {
    flex: 1,
    padding: 16,
    paddingTop: 12,
    justifyContent: 'flex-start',
  },
  calendarSection: {
    marginBottom: 16,
  },
  circleSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 280,
  },
});

