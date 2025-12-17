import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../store/hooks';
import { getTodayYMD } from '../utils';
import { DailyStatus } from '../types';
import dayjs from 'dayjs';

const DAYS = ['日', '一', '二', '三', '四', '五', '六'];
type ViewMode = 'week' | 'month' | 'year';

export default function Calendar() {
  const { history, todayRecord } = useAppSelector(state => state.workout);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('week');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const todayYMD = getTodayYMD();

  const getDaysInMonth = (y: number, m: number) => 
    new Date(y, m + 1, 0).getDate();
  
  const getFirstDayOfMonth = (y: number, m: number) => 
    new Date(y, m, 1).getDay();

  // 获取本周的日期
  const getWeekDays = () => {
    const today = dayjs(currentDate);
    const startOfWeek = today.startOf('week'); // 周日
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(startOfWeek.add(i, 'day'));
    }
    return days;
  };

  const renderWeek = () => {
    const weekDays = getWeekDays();
    return weekDays.map((day, idx) => {
      const dateStr = day.format('YYYY-MM-DD');
      const record = history[dateStr];
      const isToday = dateStr === todayYMD;
      
      let status = record?.status;
      if (isToday && todayRecord.status === DailyStatus.CHECKED_IN) {
        status = DailyStatus.CHECKED_IN;
      }

      const isCheckedIn = status === DailyStatus.CHECKED_IN;

      return (
        <View key={idx} style={styles.dayCell}>
          <View
            style={[
              styles.dayCircle,
              isCheckedIn && styles.dayCheckedIn,
              isToday && !isCheckedIn && styles.dayToday,
            ]}
          >
            <Text
              style={[
                styles.dayText,
                isCheckedIn && styles.dayCheckedInText,
                isToday && !isCheckedIn && styles.dayTodayText,
              ]}
            >
              {day.date()}
            </Text>
          </View>
        </View>
      );
    });
  };

  const renderMonth = (y: number, m: number) => {
    const totalDays = getDaysInMonth(y, m);
    const firstDay = getFirstDayOfMonth(y, m);
    const days = [];

    // 空白格子
    for (let i = 0; i < firstDay; i++) {
      days.push(<View key={`empty-${i}`} style={styles.dayCell} />);
    }

    // 日期格子
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const record = history[dateStr];
      const isToday = dateStr === todayYMD;
      
      let status = record?.status;
      if (isToday && todayRecord.status === DailyStatus.CHECKED_IN) {
        status = DailyStatus.CHECKED_IN;
      }

      const isCheckedIn = status === DailyStatus.CHECKED_IN;

      days.push(
        <View key={d} style={styles.dayCell}>
          <View
            style={[
              styles.dayCircle,
              isCheckedIn && styles.dayCheckedIn,
              isToday && !isCheckedIn && styles.dayToday,
            ]}
          >
            <Text
              style={[
                styles.dayText,
                isCheckedIn && styles.dayCheckedInText,
                isToday && !isCheckedIn && styles.dayTodayText,
              ]}
            >
              {d}
            </Text>
          </View>
        </View>
      );
    }

    return days;
  };

  const changeDate = (delta: number) => {
    if (viewMode === 'week') {
      setCurrentDate(new Date(currentDate.getTime() + delta * 7 * 24 * 60 * 60 * 1000));
    } else {
      setCurrentDate(new Date(year, month + delta, 1));
    }
  };

  const cycleViewMode = () => {
    if (viewMode === 'week') {
      setViewMode('month');
    } else if (viewMode === 'month') {
      setViewMode('year');
    } else {
      setViewMode('week');
    }
  };

  const getTitle = () => {
    if (viewMode === 'week') {
      const weekDays = getWeekDays();
      const start = weekDays[0];
      const end = weekDays[6];
      if (start.month() === end.month()) {
        return `${start.format('YYYY年M月')}`;
      }
      return `${start.format('M月')}-${end.format('M月')}`;
    } else if (viewMode === 'month') {
      return dayjs(currentDate).format('YYYY年M月');
    } else {
      return `${year}年`;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => changeDate(-1)} style={styles.navButton}>
          <Ionicons name="chevron-back" size={20} color="#6b7280" />
        </TouchableOpacity>

        <TouchableOpacity onPress={cycleViewMode}>
          <View style={styles.titleContainer}>
            <Ionicons 
              name={viewMode === 'week' ? 'calendar-outline' : viewMode === 'month' ? 'calendar' : 'calendar-sharp'} 
              size={14} 
              color="#6b7280" 
            />
            <Text style={styles.title}>{getTitle()}</Text>
            <Ionicons name="swap-horizontal" size={12} color="#9ca3af" />
          </View>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => changeDate(1)} style={styles.navButton}>
          <Ionicons name="chevron-forward" size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>

      <View style={styles.weekRow}>
        {DAYS.map((d) => (
          <View key={d} style={styles.dayCell}>
            <Text style={styles.weekText}>{d}</Text>
          </View>
        ))}
      </View>

      {viewMode === 'week' && (
        <View style={styles.daysGrid}>{renderWeek()}</View>
      )}

      {viewMode === 'month' && (
        <View style={styles.daysGrid}>{renderMonth(year, month)}</View>
      )}

      {/* 年视图弹窗 */}
      <Modal
        visible={viewMode === 'year'}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setViewMode('week')}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{year}年</Text>
              <TouchableOpacity onPress={() => setViewMode('week')}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.yearView} showsVerticalScrollIndicator={false}>
              {Array.from({ length: 12 }).map((_, i) => (
                <View key={i} style={styles.monthBlock}>
                  <Text style={styles.monthLabel}>
                    {dayjs(new Date(year, i)).format('M月')}
                  </Text>
                  <View style={styles.weekRow}>
                    {DAYS.map((d) => (
                      <View key={d} style={styles.dayCell}>
                        <Text style={styles.weekText}>{d}</Text>
                      </View>
                    ))}
                  </View>
                  <View style={styles.daysGrid}>{renderMonth(year, i)}</View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  navButton: {
    padding: 4,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9ca3af',
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  dayCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCheckedIn: {
    backgroundColor: '#10b981',
  },
  dayToday: {
    borderWidth: 2,
    borderColor: '#3b82f6',
  },
  dayText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#374151',
  },
  dayCheckedInText: {
    color: '#ffffff',
  },
  dayTodayText: {
    color: '#3b82f6',
    fontWeight: 'bold',
  },
  yearView: {
    maxHeight: 500,
  },
  monthBlock: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  monthLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6b7280',
    marginBottom: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    width: '95%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
});

