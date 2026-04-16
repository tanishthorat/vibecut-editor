import { configureStore } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";

import authReducer from "./slices/authSlice";
import projectReducer from "./slices/projectSlice";
import mergeReducer from "./slices/mergeSlice";
import creditsReducer from "./slices/creditsSlice";
import editingReducer from "./slices/editingSlice";
import renderReducer from "./slices/renderSlice";
import filmGenerationReducer from "./slices/filmGenerationSlice";
import mediaReducer from "./slices/mediaSlice";
import { persistenceMiddleware } from "./middleware/persistenceMiddleware";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    project: projectReducer,
    merge: mergeReducer,
    credits: creditsReducer,
    editing: editingReducer,
    render: renderReducer,
    filmGeneration: filmGenerationReducer,
    media: mediaReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
        ignoredPaths: ["project.activePollTimers"],
      },
    }).concat(persistenceMiddleware),
});

// Define types after the store is created
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
