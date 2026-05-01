import axiosInstance from "./axiosInstance";

export const submitProgress = async (payload) => {
  const response = await axiosInstance.post("/progress/submit", payload);
  return response.data;
};

export const getProgressStats = async () => {
  const response = await axiosInstance.get("/progress/stats");
  return response.data;
};

export const getConceptAnalysis = async () => {
  const response = await axiosInstance.get("/progress/concept-analysis");
  return response.data;
};