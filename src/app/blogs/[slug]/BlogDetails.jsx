"use client";

import { useBlogBySlug } from "@/app/api/hooks/blogs/useBlogUsers";
import Link from "next/link";
import { useParams } from "next/navigation";

// CHANGE THIS if your list page lives on /blogs instead of /blog
const LIST_URL = "/blog";

// Same date format as the list page (safe for server and browser)
const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

const BlogDetails = () => {
  // Read the slug from the URL (/blog/my-first-post -> "my-first-post")
  const { slug } = useParams();

  const { data: blog, isLoading, isError, error } = useBlogBySlug(slug);

  // Loading state
  if (isLoading) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-10 xl:py-14" aria-busy="true" aria-label="Loading blog">
        <div className="h-64 w-full animate-pulse rounded-3xl bg-grayy md:h-[420px]" />
        <div className="mx-auto mt-10 max-w-3xl">
          <div className="h-6 w-28 animate-pulse rounded-full bg-grayy" />
          <div className="mt-5 h-10 w-3/4 animate-pulse rounded bg-grayy" />
          <div className="mt-6 h-4 w-full animate-pulse rounded bg-grayy" />
          <div className="mt-3 h-4 w-5/6 animate-pulse rounded bg-grayy" />
        </div>
      </main>
    );
  }

  // Error state: 404 = blog does not exist, anything else = real error
  if (isError || !blog) {
    const notFound = error?.response?.status === 404;
    return (
      <main className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-blackk">
          {notFound ? "Blog not found" : "Something went wrong"}
        </h1>
        <p className="mt-3 text-blackk/70">
          {notFound
            ? "This blog does not exist or is no longer published."
            : "We could not load this blog. Please try again."}
        </p>
        <Link
          href={LIST_URL}
          className="mt-6 inline-block rounded-full bg-bluee px-8 py-3 font-semibold text-white transition-colors hover:bg-blackk"
        >
          Back to all blogs
        </Link>
      </main>
    );
  }

  const rawAuthor = blog.author || blog.authorName;
  const author =
    typeof rawAuthor === "string"
      ? rawAuthor
      : rawAuthor?.name || rawAuthor?.fullName || "";

  return (
<main className="w-full px-5 py-10 xl:px-8 xl:py-14 2xl:px-12" aria-busy="true" aria-label="Loading blog">     

      {/* Cover image */}
      <div className=" h-60 overflow-hidden rounded-3xl bg-grayy md:h-[420px]">
        {blog.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={blog.coverImage} alt={blog.title} className="h-full w-full object-cover" />
        )}
      </div>
            <div className="mt-6 flex items-center gap-6 text-sm">
          {author ? (
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-bluee text-xs font-bold text-white"
              >
                {author.charAt(0).toUpperCase()}
              </span>
              <span className="font-medium text-blackk/80">By {author}</span>
            </div>
          ) : (
            <span />
          )}
          <time className="text-blackk/50" dateTime={blog.publishedAt || blog.createdAt}>
            {formatDate(blog.publishedAt || blog.createdAt)}
          </time>
        </div>

      <article className="mt-10 max-w-3xl">
        {/* Category chip */}
        {blog.category && (
          <span className="inline-block rounded-full bg-bluee/10 px-3 py-1 text-xs font-semibold text-bluee">
            {blog.category}
          </span>
        )}

        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-blackk md:text-4xl xl:text-5xl">
          {blog.title}
        </h1>

        <span className="mt-4 block h-1 w-16 rounded-full bg-yelloww" />

        {/* Author + date */}
  

        {/* Short summary */}
        {blog.excerpt && (
          <p className="mt-6 text-lg leading-relaxed text-blackk/70">{blog.excerpt}</p>
        )}

        <hr className="my-8 border-blackk/10" />

        <div
          className="space-y-4 text-base leading-relaxed text-blackk/80 [&_a]:font-medium [&_a]:text-bluee [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-yelloww [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-blackk [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-blackk [&_img]:rounded-2xl [&_li]:ml-5 [&_ol]:list-decimal [&_strong]:text-blackk [&_ul]:list-disc"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />
      </article>
    </main>
  );
};

export default BlogDetails;