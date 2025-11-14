import axios from "axios";
import Constants from "expo-constants";
import AuthService from "./auth";

const API_BASE =
  Constants.manifest?.extra?.apiBase || "http://10.0.2.2:5000/api/v1";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

// Attach token from SecureStore
api.interceptors.request.use(async (config) => {
  const token = await AuthService.getToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
