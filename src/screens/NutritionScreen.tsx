import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addEntry, deleteEntry } from '../store/slices/nutritionSlice';
import { getTodayYMD, calculateTargets } from '../utils';
import { FoodEntry } from '../types';

export default function NutritionScreen() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.profile);
  const entries = useAppSelector(state => state.nutrition.entries);
  
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', kcal: '', protein: '' });

  const todayYMD = getTodayYMD();
  const targets = useMemo(() => calculateTargets(profile), [profile]);
  
  const todayEntries = entries.filter(e => e.date === todayYMD);
  
  const consumed = todayEntries.reduce((acc, curr) => ({
    kcal: acc.kcal + curr.kcal,
    protein: acc.protein + curr.protein,
  }), { kcal: 0, protein: 0 });

  const remaining = {
    kcal: Math.max(0, targets.kcal - consumed.kcal),
    protein: Math.max(0, targets.protein - consumed.protein),
  };

  const handleAdd = () => {
    if (!form.name || !form.kcal) {
      Alert.alert('提示', '请填写食物名称和热量');
      return;
    }

    const newEntry: FoodEntry = {
      id: Math.random().toString(36).substr(2, 9),
      name: form.name,
      kcal: parseInt(form.kcal) || 0,
      protein: parseInt(form.protein) || 0,
      createdAt: Date.now(),
      date: todayYMD,
    };

    dispatch(addEntry(newEntry));
    setForm({ name: '', kcal: '', protein: '' });
    setShowAdd(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      '删除确认',
      '确定要删除这条记录吗？',
      [
        { text: '取消', style: 'cancel' },
        { text: '删除', style: 'destructive', onPress: () => dispatch(deleteEntry(id)) },
      ]
    );
  };

  const ProgressBar = ({ current, max, color }: { current: number; max: number; color: string }) => {
    const pct = Math.min(100, (current / max) * 100);
    return (
      <View style={styles.progressBg}>
        <View style={[styles.progressBar, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* 统计卡片 */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Ionicons name="flame" size={18} color="#f97316" />
              <Text style={styles.statLabel}>热量</Text>
            </View>
            <View style={styles.statValues}>
              <Text style={styles.statCurrent}>{consumed.kcal}</Text>
              <Text style={styles.statTarget}>/ {targets.kcal}</Text>
            </View>
            <ProgressBar current={consumed.kcal} max={targets.kcal} color="#f97316" />
            <Text style={styles.statRemaining}>剩余 {remaining.kcal}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Ionicons name="nutrition" size={18} color="#3b82f6" />
              <Text style={styles.statLabel}>蛋白质</Text>
            </View>
            <View style={styles.statValues}>
              <Text style={styles.statCurrent}>{consumed.protein}g</Text>
              <Text style={styles.statTarget}>/ {targets.protein}g</Text>
            </View>
            <ProgressBar current={consumed.protein} max={targets.protein} color="#3b82f6" />
            <Text style={styles.statRemaining}>剩余 {remaining.protein}g</Text>
          </View>
        </View>

        {/* 食物列表 */}
        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>今日记录</Text>
          {todayEntries.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="restaurant-outline" size={48} color="#d1d5db" />
              <Text style={styles.emptyText}>还没有添加食物</Text>
            </View>
          ) : (
            todayEntries
              .sort((a, b) => b.createdAt - a.createdAt)
              .map(entry => (
                <View key={entry.id} style={styles.foodItem}>
                  <View style={styles.foodInfo}>
                    <Text style={styles.foodName}>{entry.name}</Text>
                    <Text style={styles.foodDetails}>
                      {entry.kcal} 千卡 • {entry.protein}g 蛋白质
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDelete(entry.id)}>
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              ))
          )}
        </View>
      </ScrollView>

      {/* 添加按钮 */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setShowAdd(true)}
      >
        <Ionicons name="add" size={28} color="#ffffff" />
      </TouchableOpacity>

      {/* 添加弹窗 */}
      <Modal
        visible={showAdd}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAdd(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>添加食物</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>食物名称</Text>
              <TextInput
                style={styles.input}
                placeholder="例如：鸡胸肉"
                value={form.name}
                onChangeText={(text) => setForm({ ...form, name: text })}
                autoFocus={true}
              />
            </View>

            <View style={styles.inputRow}>
              <View style={[styles.inputGroup, styles.inputHalf]}>
                <Text style={styles.inputLabel}>热量（千卡）</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  keyboardType="numeric"
                  value={form.kcal}
                  onChangeText={(text) => setForm({ ...form, kcal: text })}
                />
              </View>

              <View style={[styles.inputGroup, styles.inputHalf]}>
                <Text style={styles.inputLabel}>蛋白质（克）</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  keyboardType="numeric"
                  value={form.protein}
                  onChangeText={(text) => setForm({ ...form, protein: text })}
                />
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowAdd(false)}
              >
                <Text style={styles.cancelButtonText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleAdd}
              >
                <Text style={styles.confirmButtonText}>添加</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6b7280',
  },
  statValues: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginBottom: 8,
  },
  statCurrent: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statTarget: {
    fontSize: 12,
    color: '#9ca3af',
  },
  progressBg: {
    height: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  statRemaining: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'right',
  },
  listSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6b7280',
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 12,
  },
  foodItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 4,
  },
  foodDetails: {
    fontSize: 12,
    color: '#6b7280',
  },
  addButton: {
    position: 'absolute',
    bottom: 80,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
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
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6b7280',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: '#1f2937',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputHalf: {
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6b7280',
  },
  confirmButton: {
    backgroundColor: '#10b981',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});

