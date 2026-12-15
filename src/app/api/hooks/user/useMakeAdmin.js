"use client";

import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { userService } from "../../services/userService";

export function useMakeAdmin() {
  return useMutation({
    mutationFn: (adminData) => userService.createAdmin(adminData),
  });
}

export function isAdminEmailAlreadyUsed(error) {
  return axios.isAxiosError(error) && error.response?.status === 409;
}

export function isNotAllowedToCreateAdmin(error) {
  return (
    axios.isAxiosError(error) &&
    (error.response?.status === 401 || error.response?.status === 403)
  );
}

// Step 4: Get a readable error message to show in the UI
export function getMakeAdminError(error) {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message || "Something went wrong. Please try again."
    );
  }
  return "Something went wrong. Please try again.";
}