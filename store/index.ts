import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector, TypedUseSelectorHook } from "react-redux";

import authReducer from "./slices/simpleAuthSlice";
import projectReducer from "./slices/projectSlice";
import editingReducer from "./slices/editingSlice";
import creditsReducer from "./slices/creditsSlice";
import filmGenerationReducer from "./slices/filmGenerationSlice";
import renderReducer from "./slices/renderSlice";
import videoProjectReducer from "./slices/videoProjectSlice";
import mediaReducer from "./slices/mediaSlice";
import { persistenceMiddleware } from "./middleware/persistenceMiddleware";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    project: projectReducer,
    editing: editingReducer,
    credits: creditsReducer,
    filmGeneration: filmGenerationReducer,
    render: renderReducer,
    videoProject: videoProjectReducer,
    media: mediaReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "persist/PERSIST",
          "persist/REHYDRATE",
          "auth/initialize/fulfilled",
          "auth/signInWithGoogle/fulfilled",
        ],
        ignoredPaths: ["auth.user", "project.activePollTimers"],
      },
    }).concat(persistenceMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
