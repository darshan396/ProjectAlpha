import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'volt.token';

export const tokenStorage = {
  get: () =>
    Platform.OS === 'web' ? AsyncStorage.getItem(KEY) : SecureStore.getItemAsync(KEY),
  set: (t: string) =>
    Platform.OS === 'web' ? AsyncStorage.setItem(KEY, t) : SecureStore.setItemAsync(KEY, t),
  clear: () =>
    Platform.OS === 'web' ? AsyncStorage.removeItem(KEY) : SecureStore.deleteItemAsync(KEY),
};
