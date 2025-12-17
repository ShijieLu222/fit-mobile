import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Easing,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// 定义状态类型
export enum DailyStatus {
  LOCKED = 'LOCKED',
  READY = 'READY',
  CHECKED_IN = 'CHECKED_IN',
}

interface WorkoutCheckInButtonProps {
  status: DailyStatus;
  label: string; // 例如: "胸三头"
  onPress: () => void;
}

export const WorkoutCheckInButton: React.FC<WorkoutCheckInButtonProps> = ({
  status,
  label,
  onPress,
}) => {
  // 动画值
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  const isLocked = status === DailyStatus.LOCKED;
  const isReady = status === DailyStatus.READY;
  const isCheckedIn = status === DailyStatus.CHECKED_IN;

  // --- 动画逻辑 ---

  useEffect(() => {
    // 状态变为 READY 时启动呼吸/脉冲动画
    if (isReady) {
      const pulseLoop = Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.05,
              duration: 1000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 1000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(glowAnim, {
              toValue: 1,
              duration: 1500,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(glowAnim, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
        ])
      );
      pulseLoop.start();

      return () => {
        pulseLoop.stop();
      };
    } else {
      // 重置动画
      pulseAnim.setValue(1);
      glowAnim.setValue(0);
    }
  }, [status]);

  // 按下按钮的缩放动画
  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.92,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  // --- 样式配置 ---

  const getColors = () => {
    switch (status) {
      case DailyStatus.LOCKED:
        return { bg: '#E5E7EB', border: '#FFFFFF', icon: '#9CA3AF', text: '#9CA3AF' };
      case DailyStatus.READY:
        return { bg: '#2563EB', border: '#FFFFFF', icon: '#FFFFFF', text: '#FFFFFF' };
      case DailyStatus.CHECKED_IN:
        return { bg: '#10B981', border: '#6EE7B7', icon: '#FFFFFF', text: '#FFFFFF' };
      default:
        return { bg: '#E5E7EB', border: '#FFF', icon: '#000', text: '#000' };
    }
  };

  const colors = getColors();

  // 动态样式
  const circleStyle: ViewStyle = {
    backgroundColor: colors.bg,
    borderColor: colors.border,
  };

  // 外圈光晕缩放插值
  const glowScale = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.6, 0.3, 0],
  });

  return (
    <View style={styles.container}>
      {/* 底部文字 (Today's Focus) */}
      <View style={styles.headerContainer}>
        <Text style={styles.subHeader}>今天锻炼</Text>
        <Text style={styles.headerTitle}>{label}</Text>
      </View>

      <View style={styles.buttonWrapper}>
        {/* 1. 动态扩散光环 (仅在 READY 状态显示) */}
        {isReady && (
          <Animated.View
            style={[
              styles.glowRing,
              {
                opacity: glowOpacity,
                transform: [{ scale: glowScale }],
                backgroundColor: '#3B82F6', // 蓝色光环
              },
            ]}
          />
        )}

        {/* 2. 呼吸效果的背景层 (用于 READY 状态的整体缩放) */}
        <Animated.View
          style={[
            styles.pulseLayer,
            {
              transform: [{ scale: isReady ? pulseAnim : 1 }],
            },
          ]}
        >
          {/* 3. 实际可点击按钮 */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={!isLocked && !isCheckedIn ? onPress : undefined}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={isLocked || isCheckedIn}
          >
            <Animated.View
              style={[
                styles.mainCircle,
                circleStyle,
                { transform: [{ scale: scaleAnim }] },
                // READY 状态添加强烈阴影
                isReady && styles.readyShadow,
              ]}
            >
              {/* 图标 */}
              <View style={styles.iconContainer}>
                {isLocked && <Ionicons name="lock-closed" size={48} color={colors.icon} />}
                {isReady && <Ionicons name="barbell" size={56} color={colors.icon} />}
                {isCheckedIn && <Ionicons name="checkmark" size={64} color={colors.icon} />}
              </View>

              {/* 状态文字 */}
              <Text style={[styles.statusText, { color: colors.text }]}>
                {isCheckedIn ? '已完成' : isReady ? '开始' : '锁定'}
              </Text>

              {/* 提示小字 */}
              {isReady && (
                <Text style={styles.hintText}>点击打卡</Text>
              )}
            </Animated.View>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
};

const CIRCLE_SIZE = 240;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  headerContainer: {
    marginBottom: 24,
    alignItems: 'center',
  },
  subHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F2937',
  },
  buttonWrapper: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  // 外层扩散光环
  glowRing: {
    position: 'absolute',
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
  },
  // 呼吸层
  pulseLayer: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 主按钮圆圈
  mainCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
    // 基础阴影
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  // READY 状态的特殊发光阴影
  readyShadow: {
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 20,
  },
  iconContainer: {
    marginBottom: 10,
  },
  statusText: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  hintText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
});

