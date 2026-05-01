import axiosInstance from "./axiosInstance";

export const getProfile = async () => {
  const response = await axiosInstance.get("/profile");
  return response.data;
};

export const updateProfile = async (payload) => {
  const response = await axiosInstance.put("/profile", payload);
  return response.data;
};

export const updatePreferences = async (payload) => {
  const response = await axiosInstance.put("/profile/preferences", payload);
  return response.data;
};

export const updatePassword = async (payload) => {
  const response = await axiosInstance.put("/profile/password", payload);
  return response.data;
};