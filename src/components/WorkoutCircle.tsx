import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Modal,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setTodayType, confirmToday, checkIn, cancelCheckIn } from '../store/slices/workoutSlice';
import { WorkoutType, DailyStatus } from '../types';
import { WORKOUT_LABELS, WORKOUT_COLORS, WORKOUT_TEMPLATES } from '../constants';

export default function WorkoutCircle() {
  const dispatch = useAppDispatch();
  const { todayRecord } = useAppSelector(state => state.workout);
  const { status, selectedType } = todayRecord;
  const [showTemplate, setShowTemplate] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);

  const workoutTypes = Object.values(WorkoutType);

  const handlePrev = () => {
    if (status !== DailyStatus.LOCKED) return;
    const currentIndex = workoutTypes.indexOf(selectedType);
    const prevIndex = (currentIndex - 1 + workoutTypes.length) % workoutTypes.length;
    dispatch(setTodayType(workoutTypes[prevIndex]));
  };

  const handleNext = () => {
    if (status !== DailyStatus.LOCKED) return;
    const currentIndex = workoutTypes.indexOf(selectedType);
    const nextIndex = (currentIndex + 1) % workoutTypes.length;
    dispatch(setTodayType(workoutTypes[nextIndex]));
  };

  const handleConfirm = () => {
    dispatch(confirmToday());
  };

  const handleCheckIn = () => {
    Alert.alert(
      '完成训练',
      '确认完成今日训练并打卡？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认',
          onPress: () => dispatch(checkIn()),
        },
      ]
    );
  };

  const handleCancelCheckIn = () => {
    Alert.alert(
      '撤销打卡',
      '确定要撤销今日的打卡记录吗？',
      [
        { text: '保留', style: 'cancel' },
        {
          text: '撤销',
          style: 'destructive',
          onPress: () => dispatch(cancelCheckIn()),
        },
      ]
    );
  };

  const isLocked = status === DailyStatus.LOCKED;
  const isReady = status === DailyStatus.READY;
  const isCheckedIn = status === DailyStatus.CHECKED_IN;

  const circleColor = isLocked
    ? '#d1d5db'
    : isCheckedIn
    ? '#10b981'
    : WORKOUT_COLORS[selectedType];

  return (
    <View style={styles.container}>
      {/* 类型选择器 */}
      <View style={styles.selectorRow}>
        <TouchableOpacity
          onPress={handlePrev}
          disabled={!isLocked}
          style={[styles.navButton, !isLocked && styles.hidden]}
        >
          <Ionicons name="chevron-back" size={28} color="#6b7280" />
        </TouchableOpacity>

        <View style={styles.typeInfo}>
          <Text style={styles.typeLabel}>今天锻炼</Text>
          <Text style={styles.typeName}>{WORKOUT_LABELS[selectedType]}</Text>
        </View>

        <TouchableOpacity
          onPress={handleNext}
          disabled={!isLocked}
          style={[styles.navButton, !isLocked && styles.hidden]}
        >
          <Ionicons name="chevron-forward" size={28} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {/* 大圆形按钮 */}
      <View style={styles.circleContainer}>
        <TouchableOpacity
          onPress={isReady ? handleCheckIn : undefined}
          disabled={isLocked || isCheckedIn}
          activeOpacity={isReady ? 0.7 : 1}
          style={[
            styles.circle,
            { backgroundColor: circleColor },
            isReady && styles.circleReady,
          ]}
        >
          {isLocked && <Ionicons name="lock-closed" size={40} color="#9ca3af" />}
          {isReady && <Ionicons name="barbell" size={48} color="#ffffff" />}
          {isCheckedIn && <Ionicons name="checkmark" size={56} color="#ffffff" />}

          <Text style={styles.circleText}>
            {isCheckedIn ? '已完成' : isReady ? '开始' : '锁定'}
          </Text>
          {isReady && <Text style={styles.circleHint}>点击打卡</Text>}
        </TouchableOpacity>

        {/* 确认按钮 */}
        {isLocked && (
          <TouchableOpacity onPress={handleConfirm} style={styles.confirmButton}>
            <Ionicons name="checkmark" size={20} color="#ffffff" />
          </TouchableOpacity>
        )}

        {/* 取消打卡按钮 */}
        {isCheckedIn && (
          <TouchableOpacity 
            onPress={handleCancelCheckIn} 
            style={styles.cancelButton}
          >
            <Ionicons name="refresh" size={20} color="#6b7280" />
            <Text style={styles.cancelButtonText}>撤销打卡</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 查看训练计划按钮 */}
      {(isCheckedIn || isReady) && (
        <TouchableOpacity 
          style={styles.viewPlanButton}
          onPress={() => setShowTemplate(true)}
        >
          <Ionicons name="list-outline" size={20} color="#3b82f6" />
          <Text style={styles.viewPlanText}>查看训练计划</Text>
        </TouchableOpacity>
      )}

      {/* 训练计划弹窗 */}
      <Modal
        visible={showTemplate}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowTemplate(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {WORKOUT_LABELS[selectedType]}训练计划
              </Text>
              <TouchableOpacity onPress={() => setShowTemplate(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.exerciseList} showsVerticalScrollIndicator={false}>
              {WORKOUT_TEMPLATES[selectedType].map((exercise, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.exerciseItem}
                  onPress={() => setSelectedExercise(exercise.name)}
                >
                  <View style={styles.exerciseInfo}>
                    <Text style={styles.exerciseNumber}>{idx + 1}</Text>
                    <View style={styles.exerciseDetails}>
                      <Text style={styles.exerciseName}>{exercise.name}</Text>
                      <Text style={styles.exerciseSets}>{exercise.sets}</Text>
                    </View>
                  </View>
                  <Ionicons name="image-outline" size={20} color="#9ca3af" />
                </TouchableOpacity>
              ))}
            </ScrollView>

            {isCheckedIn && (
              <View style={styles.completedBadge}>
                <Ionicons name="checkmark-circle" size={16} color="#10b981" />
                <Text style={styles.completedText}>今日训练已完成</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* 动作示例图片弹窗 */}
      <Modal
        visible={selectedExercise !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedExercise(null)}
      >
        <TouchableOpacity 
          style={styles.imageModalOverlay}
          activeOpacity={1}
          onPress={() => setSelectedExercise(null)}
        >
          <View style={styles.imageModalContent}>
            <Text style={styles.exerciseImageTitle}>{selectedExercise}</Text>
            <View style={styles.imagePlaceholder}>
              <Ionicons name="images-outline" size={64} color="#d1d5db" />
              <Text style={styles.imagePlaceholderText}>示例图片</Text>
              <Text style={styles.imagePlaceholderHint}>
                (功能开发中，敬请期待)
              </Text>
            </View>
            <TouchableOpacity 
              style={styles.closeImageButton}
              onPress={() => setSelectedExercise(null)}
            >
              <Text style={styles.closeImageButtonText}>关闭</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: '100%',
    paddingTop: 8,
  },
  selectorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: 260,
    marginBottom: 16,
  },
  navButton: {
    padding: 8,
  },
  hidden: {
    opacity: 0,
  },
  typeInfo: {
    alignItems: 'center',
  },
  typeLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  typeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 4,
  },
  circleContainer: {
    position: 'relative',
    marginVertical: 8,
  },
  circle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 6,
    borderColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  circleReady: {
    shadowColor: '#3b82f6',
    shadowOpacity: 0.4,
    shadowRadius: 16,
  },
  circleText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 6,
  },
  circleHint: {
    fontSize: 11,
    color: '#ffffff',
    opacity: 0.8,
    marginTop: 3,
  },
  confirmButton: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  cancelButton: {
    position: 'absolute',
    bottom: -25,
    left: 160, // 放在左下角
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 10,
  },
  cancelButtonText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  viewPlanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#bfdbfe',
    bottom: -25,
  },
  viewPlanText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 32,
    maxHeight: '70%',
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
  exerciseList: {
    maxHeight: 400,
  },
  exerciseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  exerciseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  exerciseNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3b82f6',
    backgroundColor: '#eff6ff',
    width: 32,
    height: 32,
    borderRadius: 16,
    textAlign: 'center',
    lineHeight: 32,
  },
  exerciseDetails: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  exerciseSets: {
    fontSize: 12,
    color: '#6b7280',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 12,
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    gap: 8,
  },
  completedText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981',
  },
  imageModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  imageModalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 350,
    alignItems: 'center',
  },
  exerciseImageTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  imagePlaceholder: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  imagePlaceholderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9ca3af',
    marginTop: 12,
  },
  imagePlaceholderHint: {
    fontSize: 12,
    color: '#d1d5db',
    marginTop: 4,
  },
  closeImageButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  closeImageButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});

