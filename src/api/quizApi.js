import axiosInstance from "./axiosInstance";

export const getQuizzes = async (params = {}) => {
  const response = await axiosInstance.get("/quizzes", { params });
  return response.data;
};

export const startQuiz = async (params = {}) => {
  const response = await axiosInstance.get("/quizzes/start", { params });
  return response.data;
};

export const getQuizRecommendation = async () => {
  const response = await axiosInstance.get("/quizzes/recommendation");
  return response.data;
};