import axiosInstance from "./axiosInstance";

export const getQuestions = async (params = {}) => {
  const response = await axiosInstance.get("/questions", { params });
  return response.data;
};

export const createQuestion = async (payload) => {
  const response = await axiosInstance.post("/questions", payload);
  return response.data;
};

export const updateQuestion = async (id, payload) => {
  const response = await axiosInstance.put(`/questions/${id}`, payload);
  return response.data;
};

export const deleteQuestion = async (id) => {
  const response = await axiosInstance.delete(`/questions/${id}`);
  return response.data;
};