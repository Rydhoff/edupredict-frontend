import axiosInstance from "./axiosInstance";

export const getStudentDashboard = async () => {
  const response = await axiosInstance.get("/dashboard/student");
  return response.data;
};