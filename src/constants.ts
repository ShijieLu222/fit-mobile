import { WorkoutType, WorkoutTemplate } from './types';

// 周期起点日期
export const CYCLE_START_DATE = '2025-01-01';

// 训练模板
export const WORKOUT_TEMPLATES: Record<WorkoutType, WorkoutTemplate[]> = {
  [WorkoutType.CHEST_TRI]: [
    { name: '卧推', sets: '4x6-10' },
    { name: '上斜哑铃推举', sets: '3x8-12' },
    { name: '胸部飞鸟', sets: '3x10-15' },
    { name: '俯卧撑', sets: '3xAMRAP' },
    { name: '三头肌下压', sets: '3x10-15' },
    { name: '过顶臂屈伸', sets: '3x10-15' },
  ],
  [WorkoutType.BACK_BI]: [
    { name: '引体向上/高位下拉', sets: '4x6-10' },
    { name: '杠铃划船', sets: '3x8-12' },
    { name: '单臂哑铃划船', sets: '3x10-12' },
    { name: '面拉', sets: '3x12-15' },
    { name: '杠铃弯举', sets: '3x8-12' },
    { name: '锤式弯举', sets: '3x10-12' },
  ],
  [WorkoutType.LEGS_SHOULDERS]: [
    { name: '深蹲/腿举', sets: '4x6-10' },
    { name: '罗马尼亚硬拉', sets: '3x8-12' },
    { name: '行走弓步', sets: '3x10-12' },
    { name: '腿弯举', sets: '3x10-15' },
    { name: '过顶推举', sets: '4x6-10' },
    { name: '侧平举', sets: '3x12-15' },
  ],
  [WorkoutType.REST]: [
    { name: '全身拉伸', sets: '10-20分钟' },
    { name: '轻松散步', sets: '20-30分钟' },
    { name: '泡沫轴放松', sets: '可选' },
    { name: '充足睡眠和补水', sets: '必须' },
  ],
};

// 训练类型标签
export const WORKOUT_LABELS: Record<WorkoutType, string> = {
  [WorkoutType.CHEST_TRI]: '胸三头',
  [WorkoutType.BACK_BI]: '背二头',
  [WorkoutType.LEGS_SHOULDERS]: '腿肩',
  [WorkoutType.REST]: '休息',
};

// 训练类型颜色（用于样式）
export const WORKOUT_COLORS: Record<WorkoutType, string> = {
  [WorkoutType.CHEST_TRI]: '#3b82f6', // blue
  [WorkoutType.BACK_BI]: '#f59e0b', // amber
  [WorkoutType.LEGS_SHOULDERS]: '#ef4444', // red
  [WorkoutType.REST]: '#10b981', // emerald
};

