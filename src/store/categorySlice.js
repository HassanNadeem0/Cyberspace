import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  category: "Education",
  query: ""
}

const categorySlice = createSlice({
  name: "category",
  initialState,
  reducers: {
    Category: (state, action) => {
      state.category = action.payload; // Correct property
    },
    CategorySearch: (state, action) => {
      state.query = action.payload;
    }
  }
})


export const { Category, CategorySearch } = categorySlice.actions;
export default categorySlice.reducer;