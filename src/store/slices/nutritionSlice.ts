import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { NutritionState, FoodEntry } from '../../types';

const initialState: NutritionState = {
  entries: [],
};

const nutritionSlice = createSlice({
  name: 'nutrition',
  initialState,
  reducers: {
    addEntry: (state, action: PayloadAction<FoodEntry>) => {
      state.entries.unshift(action.payload);
    },
    deleteEntry: (state, action: PayloadAction<string>) => {
      state.entries = state.entries.filter(e => e.id !== action.payload);
    },
  },
});

export const { addEntry, deleteEntry } = nutritionSlice.actions;
export default nutritionSlice.reducer;

