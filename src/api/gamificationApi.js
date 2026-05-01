import axiosInstance from "./axiosInstance";

export const getMyGamification = async () => {
  const response = await axiosInstance.get("/gamification/me");
  return response.data;
};

export const getAchievements = async () => {
  const response = await axiosInstance.get("/gamification/achievements");
  return response.data;
};