import axiosInstance from "./axiosInstance";

export const getConcepts = async () => {
  const response = await axiosInstance.get("/concepts");
  return response.data;
};