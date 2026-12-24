// What a phone in the React Native chapter can import. Bundled by tools/build-reactnative.js.
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import * as Client from 'react-dom/client';
import * as RN from 'react-native';
import * as Router from 'expo-router';
import { ExpoRoot } from 'expo-router/build/ExpoRoot';
import { unstable_batchedUpdates } from 'react-dom';
import * as SafeArea from 'react-native-safe-area-context';
import * as Reanimated from 'react-native-reanimated';
import * as Gestures from 'react-native-gesture-handler';
import * as FlashList from '@shopify/flash-list';
import * as Svg from 'react-native-svg';
import * as Zustand from 'zustand';
import * as ZustandMiddleware from 'zustand/middleware';
import * as ZustandShallow from 'zustand/react/shallow';
import * as Query from '@tanstack/react-query';
import * as HookForm from 'react-hook-form';

window.RNX = {
  React, ReactDOM, createRoot: Client.createRoot, ExpoRoot, unstable_batchedUpdates,
  modules: {
    'react': React, 'react-native': RN, 'expo-router': Router, 'react-native-safe-area-context': SafeArea, 'react-native-reanimated': Reanimated,
    'react-native-gesture-handler': Gestures, '@shopify/flash-list': FlashList, 'react-native-svg': Svg, 'zustand': Zustand, 'zustand/middleware': ZustandMiddleware,
    'zustand/react/shallow': ZustandShallow, '@tanstack/react-query': Query, 'react-hook-form': HookForm
  }
};
