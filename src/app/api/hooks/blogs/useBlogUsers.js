"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { blogService } from "../../services/blogService";
import { blogKeys } from "../../../../../libs/queryKeys";


// STEP 1: Public blog data changes rarely, so keep it "fresh" for 5 minutes.
// This avoids calling the API again every time a visitor opens the page.
const FIVE_MINUTES = 5 * 60 * 1000;

// ---------------------------------------------------------------------------
// STEP 2: List of published blogs for the /blog page.
// params = { page, limit, category }  (all optional)
// Returns { items, total, page, pages }
// Note: items have only card data (title, excerpt, coverImage...), not the full content.
// ---------------------------------------------------------------------------
export const useBlogs = (params = {}) =>
  useQuery({
    queryKey: blogKeys.list(params),
    queryFn: () => blogService.getAll(params),
    staleTime: FIVE_MINUTES,
    // Keeps the old page on screen while the next page loads (no flicker on pagination)
    placeholderData: keepPreviousData,
    // Return only the useful part, so components use data.items, not data.data.items
    select: (response) => response.data,
  });

// ---------------------------------------------------------------------------
// STEP 3: One published blog by its slug, for /blog/[slug].
// Returns the full blog: { blogId, title, slug, content, coverImage, ... }
// ---------------------------------------------------------------------------
export const useBlogBySlug = (slug) =>
  useQuery({
    queryKey: blogKeys.detail(slug),
    queryFn: () => blogService.getBySlug(slug),
    // Do not call the API until we have a slug
    enabled: Boolean(slug),
    staleTime: FIVE_MINUTES,
    // A 404 means "this blog does not exist". Retrying will not change that,
    // so only retry other errors (network problems) once.
    retry: (failureCount, error) => error?.response?.status !== 404 && failureCount < 1,
    select: (response) => response.data,
  });