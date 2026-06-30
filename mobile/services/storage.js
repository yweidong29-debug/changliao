import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  TOKEN: '@changliao/token',
  USER: '@changliao/user',
};

export async function getStoredAuth() {
  const [token, userRaw] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEYS.TOKEN),
    AsyncStorage.getItem(STORAGE_KEYS.USER),
  ]);
  return {
    token,
    user: userRaw ? JSON.parse(userRaw) : null,
  };
}

export async function persistAuth(token, user) {
  await Promise.all([
    AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token),
    AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
  ]);
}

export async function clearStoredAuth() {
  await Promise.all([
    AsyncStorage.removeItem(STORAGE_KEYS.TOKEN),
    AsyncStorage.removeItem(STORAGE_KEYS.USER),
  ]);
}
