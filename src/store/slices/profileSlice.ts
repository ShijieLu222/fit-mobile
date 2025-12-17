import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserProfile } from '../../types';

const initialState: UserProfile = {
  weightKg: 75,
  heightCm: 175,
  age: 25,
  gender: 'male',
  activityFactor: 1.375,
  goal: 'MAINTAIN',
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    updateProfile: (state, action: PayloadAction<Partial<UserProfile>>) => {
      return { ...state, ...action.payload };
    },
  },
});

export const { updateProfile } = profileSlice.actions;
export default profileSlice.reducer;

