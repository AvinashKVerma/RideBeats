import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "ridebeats_token";

const setToken = async (token: string) => {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
};

const getToken = async () => {
  return await SecureStore.getItemAsync(TOKEN_KEY);
};

const clearToken = async () => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
};

export default { setToken, getToken, clearToken };
