import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { MetaState } from '../../types';

const initialState: MetaState = {
  lastActiveYMD: null,
};

const metaSlice = createSlice({
  name: 'meta',
  initialState,
  reducers: {
    setLastActive: (state, action: PayloadAction<string>) => {
      state.lastActiveYMD = action.payload;
    },
  },
});

export const { setLastActive } = metaSlice.actions;
export default metaSlice.reducer;

