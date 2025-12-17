import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { WorkoutState, WorkoutType, DailyStatus } from '../../types';
import { getTodayYMD, getRecommendedWorkout } from '../../utils';

const initialState: WorkoutState = {
  history: {},
  todayRecord: {
    date: getTodayYMD(),
    status: DailyStatus.LOCKED,
    selectedType: getRecommendedWorkout(getTodayYMD()),
  },
};

const workoutSlice = createSlice({
  name: 'workout',
  initialState,
  reducers: {
    setTodayType: (state, action: PayloadAction<WorkoutType>) => {
      state.todayRecord.selectedType = action.payload;
    },
    confirmToday: (state) => {
      state.todayRecord.status = DailyStatus.READY;
    },
    checkIn: (state) => {
      const today = state.todayRecord.date;
      const finishedRecord = {
        ...state.todayRecord,
        status: DailyStatus.CHECKED_IN,
        checkedInAt: Date.now(),
      };
      state.todayRecord = finishedRecord;
      state.history[today] = finishedRecord;
    },
    cancelCheckIn: (state) => {
      const today = state.todayRecord.date;
      // 恢复到 READY 状态
      state.todayRecord = {
        ...state.todayRecord,
        status: DailyStatus.READY,
        checkedInAt: undefined,
      };
      // 从历史记录中删除
      if (state.history[today]) {
        delete state.history[today];
      }
    },
    resetToday: (state, action: PayloadAction<{ type: WorkoutType; date: string }>) => {
      state.todayRecord = {
        date: action.payload.date,
        status: DailyStatus.LOCKED,
        selectedType: action.payload.type,
      };
    },
  },
});

export const { setTodayType, confirmToday, checkIn, cancelCheckIn, resetToday } = workoutSlice.actions;
export default workoutSlice.reducer;

