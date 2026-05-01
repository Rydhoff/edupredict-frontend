import axiosInstance from "./axiosInstance";

export const getTeacherDashboard = async () => {
  const response = await axiosInstance.get("/teacher/dashboard");
  return response.data;
};

export const getStudentsProgress = async () => {
  const response = await axiosInstance.get("/teacher/students-progress");
  return response.data;
};

export const getConceptPerformance = async () => {
  const response = await axiosInstance.get("/teacher/concept-performance");
  return response.data;
};