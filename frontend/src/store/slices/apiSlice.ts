import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../index';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Alerts', 'Devices', 'Analytics'],
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    getSummary: builder.query({
      query: () => '/dashboard/summary',
    }),
    getHealth: builder.query({
      query: () => '/dashboard/health',
    }),
    getDevices: builder.query({
      query: () => '/dashboard/devices',
      providesTags: ['Devices'],
    }),
    createDevice: builder.mutation({
      query: (device) => ({
        url: '/dashboard/devices',
        method: 'POST',
        body: device,
      }),
      invalidatesTags: ['Devices'],
    }),
    updateDevice: builder.mutation({
      query: (device) => ({
        url: `/dashboard/devices/${device.id}`,
        method: 'PUT',
        body: device,
      }),
      invalidatesTags: ['Devices'],
    }),
    deleteDevice: builder.mutation({
      query: (id) => ({
        url: `/dashboard/devices/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Devices'],
    }),
    heartbeatDevice: builder.mutation({
      query: (id) => ({
        url: `/dashboard/devices/${id}/heartbeat`,
        method: 'POST',
      }),
      invalidatesTags: ['Devices'],
    }),
    getAlerts: builder.query({
      query: (queryParams = '') => `/dashboard/alerts${queryParams}`,
      providesTags: ['Alerts'],
    }),
    acknowledgeAlert: builder.mutation({
      query: (id) => ({
        url: `/dashboard/alerts/${id}/acknowledge`,
        method: 'POST',
      }),
      invalidatesTags: ['Alerts'],
    }),
    resolveAlert: builder.mutation({
      query: (id) => ({
        url: `/dashboard/alerts/${id}/resolve`,
        method: 'POST',
      }),
      invalidatesTags: ['Alerts'],
    }),
    getAnalytics: builder.query({
      query: (queryParams = '') => `/dashboard/analytics${queryParams}`,
      providesTags: ['Analytics'],
    }),
  }),
});

export const {
  useLoginMutation,
  useGetSummaryQuery,
  useGetHealthQuery,
  useGetDevicesQuery, useCreateDeviceMutation, useUpdateDeviceMutation, useDeleteDeviceMutation, useHeartbeatDeviceMutation,
  useGetAlertsQuery,
  useAcknowledgeAlertMutation,
  useResolveAlertMutation,
  useGetAnalyticsQuery,
} = apiSlice;
