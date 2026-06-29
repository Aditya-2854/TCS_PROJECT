import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface WebSocketState {
  isConnected: boolean;
  liveReadings: any[];
  liveAlerts: any[];
  liveTelemetry: Record<string, any>;
}

const initialState: WebSocketState = {
  isConnected: false,
  liveReadings: [],
  liveAlerts: [],
  liveTelemetry: {},
};

const websocketSlice = createSlice({
  name: 'websocket',
  initialState,
  reducers: {
    setConnected: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    },
    addLiveReading: (state, action: PayloadAction<any>) => {
      // Keep only last 50 readings in state
      state.liveReadings = [action.payload, ...state.liveReadings].slice(0, 50);
      state.liveTelemetry[action.payload.sensor_id] = action.payload;
    },
    addLiveAlert: (state, action: PayloadAction<any>) => {
      state.liveAlerts = [action.payload, ...state.liveAlerts].slice(0, 50);
    },
  },
});

export const { setConnected, addLiveReading, addLiveAlert } = websocketSlice.actions;
export default websocketSlice.reducer;
