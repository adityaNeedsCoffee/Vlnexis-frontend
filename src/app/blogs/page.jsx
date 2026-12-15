"use client";

import { useState } from "react";
import Link from "next/link";
// STEP 1: adjust these paths to where your hook files live
import { useBlogs } from "@/app/api/hooks/blogs/useBlogUsers";
import { getBlogError } from "@/app/api/hooks/blogs/useBlogAdmin";

const PAGE_SIZE = 9;

// STEP 2: category tabs. The value must match the "category" text the admin types
// in the blog form. Edit this list to match your real categories.
const CATEGORIES = [
  { label: "All", value: "" },
  { label: "Case Studies", value: "case-studies" },
];

// Same date format on the server and in the browser (avoids hydration warnings)
const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

// Placeholder card shown while blogs are loading
function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-3xl border border-blackk/5 bg-white" aria-hidden="true">
      <div className="h-52 bg-grayy" />
      <div className="p-6">
        <div className="h-4 w-1/3 rounded bg-grayy" />
        <div className="mt-4 h-6 w-3/4 rounded bg-grayy" />
        <div className="mt-3 h-4 w-full rounded bg-grayy" />
        <div className="mt-2 h-4 w-2/3 rounded bg-grayy" />
      </div>
    </div>
  );
}

export default function BlogPage() {
  // STEP 3: page state
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState(""); // "" = all categories

  // STEP 4: the hook. category: undefined means it is not sent to the API.
  const { data, isLoading, isError, error, refetch, isFetching, isPlaceholderData } = useBlogs({
    page,
    limit: PAGE_SIZE,
    category: category || undefined,
  });

  const blogs = data?.items ?? [];

  const changeCategory = (value) => {
    setCategory(value);
    setPage(1); // a new filter always starts from page 1
  };

  const goToPage = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    // CHANGED: same side padding as the navbar (px-5 xl:px-8 2xl:px-12), full width.
    // Before: "mx-auto max-w-6xl px-5 py-12 xl:py-16"
    <main className="w-full px-5 py-12 xl:px-8 xl:py-16 2xl:px-12">
      {/* Header */}
      <header className="max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight text-blackk md:text-5xl">Our Blog</h1>
        <span className="mt-4 block h-1 w-16 rounded-full bg-yelloww" />
        <p className="mt-4 text-lg leading-relaxed text-blackk/70">
          Insights, updates and practical guides from our team.
        </p>
      </header>

      {/* Category tabs (hidden when there is only the "All" tab) */}
      {CATEGORIES.length > 1 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {CATEGORIES.map((item) => (
            <button
              key={item.label}
              onClick={() => changeCategory(item.value)}
              className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${
                category === item.value ? "bg-bluee text-white" : "bg-white text-blackk hover:bg-bluee/10"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3 xl:gap-8" aria-busy="true" aria-label="Loading blogs">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      )}

      {/* Error state, with a retry button */}
      {isError && (
        <div role="alert" className="mt-10 rounded-3xl border border-blackk/5 bg-white p-10 text-center">
          <p className="text-lg font-semibold text-blackk">We could not load the blogs.</p>
          <p className="mt-2 text-blackk/70">{getBlogError(error)}</p>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="mt-6 cursor-pointer rounded-full bg-bluee px-8 py-3 font-semibold text-white transition-colors hover:bg-blackk disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isFetching ? "Retrying..." : "Try again"}
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && blogs.length === 0 && (
        <p className="mt-10 rounded-3xl border border-blackk/5 bg-white p-10 text-center text-blackk/70">
          No blogs found yet. Please check back soon.
        </p>
      )}

      {/* Blog cards */}
      {!isLoading && !isError && blogs.length > 0 && (
        <div
          className={`mt-10 grid gap-6 transition-opacity sm:grid-cols-2 xl:grid-cols-3 xl:gap-8 ${
            isPlaceholderData ? "opacity-60" : ""
          }`}
        >
          {blogs.map((blog) => (
            <Link
              key={blog.blogId}
              href={`/blogs/${blog.slug}`}
              className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-blackk/5 bg-white shadow-[0_10px_30px_-18px_rgba(23,23,23,0.25)] transition-all duration-300 hover:-translate-y-1.5 hover:border-bluee hover:shadow-[0_28px_50px_-20px_rgba(54,112,255,0.55)]"
            >
              {/* Cover image (a plain img is used so you do not need to add every
                  image host to next.config.js. Switch to next/image later if you want) */}
              <div className="h-52 overflow-hidden bg-grayy">
                {blog.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={blog.coverImage}
                    alt={blog.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-5xl font-extrabold text-blackk/10">
                    {String(blog.blogId).padStart(2, "0")}
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-6">
                {/* Category + date */}
                <div className="flex items-center justify-between gap-3 text-xs">
                  {blog.category ? (
                    <span className="rounded-full bg-bluee/10 px-3 py-1 font-semibold text-bluee">
                      {blog.category}
                    </span>
                  ) : (
                    <span />
                  )}
                  <span className="text-blackk/50">{formatDate(blog.publishedAt || blog.createdAt)}</span>
                </div>

                <h2 className="mt-4 line-clamp-2 text-xl font-bold tracking-tight text-blackk transition-colors group-hover:text-bluee">
                  {blog.title}
                </h2>
                <span className="mt-3 block h-[3px] w-10 rounded-full bg-yelloww" />

                {blog.excerpt && (
                  <p className="mt-3 line-clamp-3 leading-relaxed text-blackk/70">{blog.excerpt}</p>
                )}

                <span className="mt-auto flex items-center gap-2 pt-6 text-sm font-semibold text-bluee">
                  Read more
                  <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination (only when there is more than one page) */}
      {data && data.pages > 1 && (
        <nav aria-label="Blog pages" className="mt-12 flex items-center justify-center gap-4">
          <button
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            className="cursor-pointer rounded-full border border-blackk/15 px-5 py-2 text-sm font-semibold transition hover:bg-grayy disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Previous
          </button>
          <span className="text-sm text-blackk/70">
            Page {data.page} of {data.pages}
          </span>
          <button
            onClick={() => goToPage(page + 1)}
            disabled={page >= data.pages}
            className="cursor-pointer rounded-full border border-blackk/15 px-5 py-2 text-sm font-semibold transition hover:bg-grayy disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next →
          </button>
        </nav>
      )}
    </main>
  );
}