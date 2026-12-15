"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { blogKeys } from "../../../../../libs/queryKeys";
import { blogService } from "../../services/blogService";

// STEP 1: Error helper (same idea as getServiceError).
// Your backend sends { success: false, message: "..." }, so we read that message first.
export const getBlogError = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

// ---------------------------------------------------------------------------
// QUERIES (reading data)
// ---------------------------------------------------------------------------

// STEP 2: Admin table, drafts included.
// params = { page, limit, status }  ->  status is "draft", "published" or empty for all
export const useAdminBlogs = (params = {}) =>
  useQuery({
    queryKey: blogKeys.adminList(params),
    queryFn: () => blogService.adminList(params),
    // Keeps the old page on screen while the next page loads (no table flicker)
    placeholderData: keepPreviousData,
    // Return only { items, total, page, pages }, so components don't unwrap it
    select: (response) => response.data,
  });

// STEP 3: One blog for the edit form.
// blogId is the NUMBER (1, 2, 3...). Convert the URL string with Number() before passing it.
export const useAdminBlog = (blogId) =>
  useQuery({
    queryKey: blogKeys.adminDetail(blogId),
    queryFn: () => blogService.adminGet(blogId),
    // Do not call the API until we have a valid number
    enabled: Number.isInteger(blogId) && blogId > 0,
    // Edit forms should not refetch while the admin is typing
    refetchOnWindowFocus: false,
    select: (response) => response.data,
  });

// ---------------------------------------------------------------------------
// MUTATIONS (changing data)
// ---------------------------------------------------------------------------

// STEP 4: After any change, refresh every blog query (admin table, edit form, public lists).
const useRefreshBlogs = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: blogKeys.all });
};

// STEP 5: Create a blog.
// Usage: const { mutate, isPending, error } = useCreateBlog();
//        mutate(formValues, { onSuccess: (res) => router.push("/admin/blogs") });
export const useCreateBlog = () => {
  const refreshBlogs = useRefreshBlogs();
  return useMutation({
    mutationFn: (payload) => blogService.adminCreate(payload),
    onSuccess: refreshBlogs,
  });
};

// STEP 6: Update a blog. Send only the fields that changed.
// Usage: mutate({ blogId: 5, payload: { title: "New title" } })
export const useUpdateBlog = () => {
  const refreshBlogs = useRefreshBlogs();
  return useMutation({
    mutationFn: ({ blogId, payload }) => blogService.adminUpdate(blogId, payload),
    onSuccess: refreshBlogs,
  });
};

// STEP 7: Publish or unpublish quickly from the table (no full form).
// Usage: mutate({ blogId: 5, status: "published" })
export const useSetBlogStatus = () => {
  const refreshBlogs = useRefreshBlogs();
  return useMutation({
    mutationFn: ({ blogId, status }) => blogService.adminSetStatus(blogId, status),
    onSuccess: refreshBlogs,
  });
};

// STEP 8: Delete a blog.
// Usage: mutate(5)   // 5 = blogId
export const useDeleteBlog = () => {
  const refreshBlogs = useRefreshBlogs();
  return useMutation({
    mutationFn: (blogId) => blogService.adminDelete(blogId),
    onSuccess: refreshBlogs,
  });
};