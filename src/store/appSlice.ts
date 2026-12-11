import { createSlice } from '@reduxjs/toolkit';

/**
 * Placeholder slice. Redux needs at least one reducer; add real state here
 * or replace this slice with feature slices as they are built.
 */
const appSlice = createSlice({
  name: 'app',
  initialState: {} as Record<string, never>,
  reducers: {},
});

export default appSlice.reducer;
