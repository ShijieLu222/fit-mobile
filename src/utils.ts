import dayjs from 'dayjs';
import { CYCLE_START_DATE } from './constants';
import { WorkoutType, UserProfile } from './types';

// 日期工具函数
export const getTodayYMD = (): string => {
  return dayjs().format('YYYY-MM-DD');
};

export const formatDateReadable = (ymd: string): string => {
  return dayjs(ymd).format('M月D日');
};

// 3练1休推荐算法
export const getRecommendedWorkout = (targetDateYMD: string): WorkoutType => {
  const start = dayjs(CYCLE_START_DATE);
  const target = dayjs(targetDateYMD);
  
  const diffDays = target.diff(start, 'day');
  let mod = diffDays % 4;
  if (mod < 0) mod += 4;

  switch (mod) {
    case 0: return WorkoutType.CHEST_TRI;
    case 1: return WorkoutType.BACK_BI;
    case 2: return WorkoutType.LEGS_SHOULDERS;
    default: return WorkoutType.REST;
  }
};

// 营养目标计算（Mifflin-St Jeor）
export const calculateTargets = (profile: UserProfile) => {
  const { weightKg, heightCm, age, gender, activityFactor, goal } = profile;
  
  let bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * age);
  if (gender === 'male') {
    bmr += 5;
  } else {
    bmr -= 161;
  }

  const tdee = bmr * activityFactor;
  
  let targetKcal = tdee;
  if (goal === 'CUT') targetKcal -= 300;
  if (goal === 'BULK') targetKcal += 250;

  const proteinTarget = Math.round(weightKg * 1.6);

  return {
    kcal: Math.round(targetKcal),
    protein: proteinTarget,
  };
};

