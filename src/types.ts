export enum WorkoutType {
  CHEST_TRI = 'CHEST_TRI',
  BACK_BI = 'BACK_BI',
  LEGS_SHOULDERS = 'LEGS_SHOULDERS',
  REST = 'REST',
}

export enum DailyStatus {
  LOCKED = 'LOCKED',
  READY = 'READY',
  CHECKED_IN = 'CHECKED_IN',
}

export interface DayRecord {
  date: string; // YYYY-MM-DD
  status: DailyStatus;
  selectedType: WorkoutType;
  checkedInAt?: number;
}

export interface WorkoutTemplate {
  name: string;
  sets: string;
}

export interface FoodEntry {
  id: string;
  name: string;
  kcal: number;
  protein: number;
  createdAt: number;
  date: string; // YYYY-MM-DD
}

export interface UserProfile {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: 'male' | 'female';
  activityFactor: number;
  goal: 'CUT' | 'MAINTAIN' | 'BULK';
}

export interface WorkoutState {
  history: Record<string, DayRecord>;
  todayRecord: DayRecord;
}

export interface NutritionState {
  entries: FoodEntry[];
}

export interface MetaState {
  lastActiveYMD: string | null;
}

