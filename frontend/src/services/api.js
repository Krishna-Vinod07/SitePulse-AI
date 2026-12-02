
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
});

export const getWebsites = async () => {
  const response = await API.get("/api/websites");
  return response.data;
};

export const addWebsite = async (website) => {
  const response = await API.post("/api/websites", website);
  return response.data;
};

export const deleteWebsite = async (id) => {
  const response = await API.delete(`/api/websites/${id}`);
  return response.data;
};


export const getWebsiteHistory = async (id) => {
  const response = await API.get(`/api/websites/${id}/history`);
  return response.data;
};

export const getWebsiteAIAnalysis = async (id) => {
  const response = await API.get(`/api/websites/${id}/ai-analysis`);
  return response.data;
};

export const getAlerts = async () => {
  const response = await API.get("/api/alerts");
  return response.data;
};

export const getSettings = async () => {
  const response = await API.get("/api/settings");
  return response.data;
};

export const updateSettings = async (settings) => {
  const response = await API.put("/api/settings", settings);
  return response.data;
};

export default API;
