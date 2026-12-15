"use client";

import { useState } from "react";
import Link from "next/link";
// STEP 1: adjust this path to where your useBlogAdmin.js file lives
import {
  getBlogError,
  useAdminBlogs,
  useAdminBlog,
  useCreateBlog,
  useUpdateBlog,
  useSetBlogStatus,
  useDeleteBlog,
} from "@/app/api/hooks/blogs/useBlogAdmin";

const PAGE_SIZE = 10;

// Filter tabs above the table. value "" means "all blogs"
const STATUS_TABS = [
  { label: "All", value: "" },
  { label: "Published", value: "published" },
  { label: "Drafts", value: "draft" },
];

// Empty form for "New blog"
const EMPTY_FORM = {
  title: "",
  slug: "",
  excerpt: "",
  category: "",
  tags: "", // typed as "tax, compliance" and converted to an array on save
  coverImage: "",
  status: "draft",
  metaTitle: "",
  metaDescription: "",
  content: "",
};

// A starter block so admins see how inline CSS works
const SAMPLE_HTML = `<h2 style="color:#3670ff;font-size:28px;margin:0 0 12px">Blog heading</h2>
<p style="font-size:16px;line-height:1.7;color:#171717">Write your paragraph here.</p>
<div style="background-color:#fff7cc;padding:16px;border-radius:12px">
  <strong>Tip:</strong> use style="..." for colours and spacing.
</div>`;

const inputClass =
  "w-full rounded-xl border border-blackk/10 bg-white px-4 py-2.5 text-sm text-blackk outline-none transition focus:border-bluee focus:ring-4 focus:ring-bluee/10";
const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-blackk/60";

// ---------------------------------------------------------------------------
// Small badge: green for published, yellow for draft
// ---------------------------------------------------------------------------
function StatusBadge({ status }) {
  const isPublished = status === "published";
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        isPublished ? "bg-green-100 text-green-700" : "bg-yelloww/30 text-blackk"
      }`}
    >
      {isPublished ? "Published" : "Draft"}
    </span>
  );
}

// ---------------------------------------------------------------------------
// PART 1: THE FORM (create + edit)
// initialBlog = null -> create mode, initialBlog = blog object -> edit mode
// ---------------------------------------------------------------------------
function BlogForm({ initialBlog, onCancel, onSaved }) {
  const isEditing = Boolean(initialBlog);

  // STEP 2: form state. In edit mode it starts with the saved blog values.
  const [form, setForm] = useState(() =>
    initialBlog
      ? {
          title: initialBlog.title || "",
          slug: initialBlog.slug || "",
          excerpt: initialBlog.excerpt || "",
          category: initialBlog.category || "",
          tags: (initialBlog.tags || []).join(", "),
          coverImage: initialBlog.coverImage || "",
          status: initialBlog.status || "draft",
          metaTitle: initialBlog.metaTitle || "",
          metaDescription: initialBlog.metaDescription || "",
          content: initialBlog.content || "",
        }
      : EMPTY_FORM
  );

  // STEP 3: the two save hooks. We use whichever matches the mode.
  const createBlog = useCreateBlog();
  const updateBlog = useUpdateBlog();
  const saveMutation = isEditing ? updateBlog : createBlog;

  // One handler for every input (uses the input's name attribute)
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // Turn "tax, compliance" into ["tax", "compliance"]
    const tagsArray = form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const payload = {
      title: form.title.trim(),
      content: form.content,
      excerpt: form.excerpt.trim(),
      category: form.category.trim(),
      tags: tagsArray,
      coverImage: form.coverImage.trim(),
      status: form.status,
      metaTitle: form.metaTitle.trim(),
      metaDescription: form.metaDescription.trim(),
      // Empty slug is not sent: the backend builds it from the title (create)
      // or keeps the old one (edit)
      ...(form.slug.trim() && { slug: form.slug.trim() }),
    };

    if (isEditing) {
      updateBlog.mutate(
        { blogId: initialBlog.blogId, payload },
        { onSuccess: () => onSaved(`Blog #${initialBlog.blogId} updated.`) }
      );
    } else {
      createBlog.mutate(payload, {
        onSuccess: (response) => onSaved(`Blog #${response.data.blogId} created.`),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-blackk">
            {isEditing ? `Edit blog #${initialBlog.blogId}` : "New blog"}
          </h2>
          <span className="mt-2 block h-[3px] w-10 rounded-full bg-yelloww" />
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-full border border-blackk/15 px-5 py-2.5 text-sm font-semibold text-blackk transition hover:bg-grayy"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="cursor-pointer rounded-full bg-bluee px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blackk disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saveMutation.isPending ? "Saving..." : isEditing ? "Save changes" : "Create blog"}
          </button>
        </div>
      </div>

      {/* Error from the backend (for example duplicate slug) */}
      {saveMutation.isError && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {getBlogError(saveMutation.error)}
        </p>
      )}

      {/* Basic details */}
      <div className="grid gap-5 rounded-2xl border border-blackk/5 bg-white p-6 shadow-[0_10px_30px_-18px_rgba(23,23,23,0.25)] md:grid-cols-2">
        <div className="md:col-span-2">
          <label className={labelClass} htmlFor="title">Title *</label>
          <input id="title" name="title" required value={form.title} onChange={handleChange} className={inputClass} />
        </div>

        <div>
          <label className={labelClass} htmlFor="slug">Slug (optional)</label>
          <input id="slug" name="slug" value={form.slug} onChange={handleChange} placeholder="auto-created from title" className={inputClass} />
        </div>

        <div>
          <label className={labelClass} htmlFor="status">Status</label>
          <select id="status" name="status" value={form.status} onChange={handleChange} className={`${inputClass} cursor-pointer`}>
            <option value="draft">Draft (hidden)</option>
            <option value="published">Published (visible)</option>
          </select>
        </div>

        <div>
          <label className={labelClass} htmlFor="category">Category</label>
          <input id="category" name="category" value={form.category} onChange={handleChange} placeholder="case-studies" className={inputClass} />
        </div>

        <div>
          <label className={labelClass} htmlFor="tags">Tags (comma separated)</label>
          <input id="tags" name="tags" value={form.tags} onChange={handleChange} placeholder="tax, compliance" className={inputClass} />
        </div>

        <div className="md:col-span-2">
          <label className={labelClass} htmlFor="coverImage">Cover image URL</label>
          <input id="coverImage" name="coverImage" value={form.coverImage} onChange={handleChange} placeholder="https://..." className={inputClass} />
        </div>

        <div className="md:col-span-2">
          <label className={labelClass} htmlFor="excerpt">
            Excerpt ({form.excerpt.length}/300)
          </label>
          <textarea id="excerpt" name="excerpt" rows={2} maxLength={300} value={form.excerpt} onChange={handleChange} className={inputClass} />
        </div>
      </div>

      {/* HTML editor + live preview */}
      <div className="rounded-2xl border border-blackk/5 bg-white p-6 shadow-[0_10px_30px_-18px_rgba(23,23,23,0.25)]">
        <div className="mb-3 flex items-center justify-between">
          <label className={`${labelClass} mb-0`} htmlFor="content">HTML content * (inline CSS allowed)</label>
          <button
            type="button"
            onClick={() => setForm((previous) => ({ ...previous, content: previous.content + SAMPLE_HTML }))}
            className="cursor-pointer rounded-full bg-bluee/10 px-4 py-1.5 text-xs font-semibold text-bluee transition hover:bg-bluee hover:text-white"
          >
            Insert sample HTML
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <textarea
            id="content"
            name="content"
            required
            value={form.content}
            onChange={handleChange}
            spellCheck={false}
            placeholder={'<h2 style="color:#3670ff">Hello</h2>'}
            className={`${inputClass} h-[460px] resize-y font-mono text-[13px] leading-relaxed`}
          />

          {/* sandbox="" = scripts cannot run inside the preview */}
          <iframe
            title="Blog preview"
            sandbox=""
            srcDoc={`<body style="font-family:sans-serif;padding:16px;margin:0">${form.content}</body>`}
            className="h-[460px] w-full rounded-xl border border-blackk/10 bg-white"
          />
        </div>
        <p className="mt-2 text-xs text-blackk/50">
          The server removes unsafe tags (like script) and unsupported CSS when you save, so the
          published blog can look slightly different from this preview.
        </p>
      </div>

      {/* SEO */}
      <div className="grid gap-5 rounded-2xl border border-blackk/5 bg-white p-6 shadow-[0_10px_30px_-18px_rgba(23,23,23,0.25)]">
        <div>
          <label className={labelClass} htmlFor="metaTitle">SEO title</label>
          <input id="metaTitle" name="metaTitle" value={form.metaTitle} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="metaDescription">SEO description</label>
          <textarea id="metaDescription" name="metaDescription" rows={2} value={form.metaDescription} onChange={handleChange} className={inputClass} />
        </div>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// PART 2: THE PAGE (table + switching between list and form)
// ---------------------------------------------------------------------------
export default function AdminBlogsPage() {
  // STEP 4: page state
  const [view, setView] = useState("list"); // "list" or "form"
  const [editingId, setEditingId] = useState(null); // blog number, or null for a new blog
  const [statusFilter, setStatusFilter] = useState(""); // "", "published" or "draft"
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null); // blog waiting for delete confirmation
  const [notice, setNotice] = useState("");

  // STEP 5: all the hooks
  const { data, isLoading, isError, error, isFetching } = useAdminBlogs({
    page,
    limit: PAGE_SIZE,
    status: statusFilter || undefined, // undefined = not sent to the API
  });
  const {
    data: editingBlog,
    isLoading: isLoadingBlog,
    isError: isBlogError,
    error: blogError,
  } = useAdminBlog(editingId); // does nothing while editingId is null
  const setBlogStatus = useSetBlogStatus();
  const deleteBlog = useDeleteBlog();

  const blogs = data?.items ?? [];

  // ----- actions -----
  const openCreate = () => {
    setEditingId(null);
    setNotice("");
    setView("form");
  };

  const openEdit = (blogId) => {
    setEditingId(blogId);
    setNotice("");
    setView("form");
  };

  const backToList = () => {
    setView("list");
    setEditingId(null);
  };

  const handleSaved = (message) => {
    setNotice(message);
    backToList();
  };

  const changeFilter = (value) => {
    setStatusFilter(value);
    setPage(1); // a new filter always starts from page 1
  };

  const toggleStatus = (blog) => {
    const nextStatus = blog.status === "published" ? "draft" : "published";
    setBlogStatus.mutate(
      { blogId: blog.blogId, status: nextStatus },
      { onSuccess: () => setNotice(`Blog #${blog.blogId} is now ${nextStatus}.`) }
    );
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteBlog.mutate(deleteTarget.blogId, {
      onSuccess: () => {
        setNotice(`Blog #${deleteTarget.blogId} deleted.`);
        // If we deleted the last blog on a page, go one page back
        if (blogs.length === 1 && page > 1) setPage(page - 1);
        setDeleteTarget(null);
      },
    });
  };

  // ----- FORM VIEW -----
  if (view === "form") {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        {editingId && isLoadingBlog && (
          <div className="h-96 animate-pulse rounded-2xl bg-grayy" aria-busy="true" />
        )}

        {editingId && isBlogError && (
          <div role="alert" className="rounded-2xl bg-white p-8 text-center">
            <p className="text-red-600">{getBlogError(blogError)}</p>
            <button onClick={backToList} className="mt-4 cursor-pointer rounded-full bg-bluee px-6 py-2.5 text-sm font-semibold text-white hover:bg-blackk">
              Back to list
            </button>
          </div>
        )}

        {/* key makes React rebuild the form when we switch between blogs */}
        {!editingId && (
          <BlogForm key="new" initialBlog={null} onCancel={backToList} onSaved={handleSaved} />
        )}
        {editingId && editingBlog && (
          <BlogForm key={editingBlog.blogId} initialBlog={editingBlog} onCancel={backToList} onSaved={handleSaved} />
        )}
      </main>
    );
  }

  // ----- LIST VIEW -----
  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-blackk">Blogs</h1>
          <span className="mt-2 block h-[3px] w-12 rounded-full bg-yelloww" />
          <p className="mt-3 text-sm text-blackk/60">{data?.total ?? 0} blogs in total</p>
        </div>
        <button
          onClick={openCreate}
          className="cursor-pointer rounded-full bg-bluee px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(54,112,255,0.8)] transition hover:-translate-y-0.5 hover:bg-blackk"
        >
          + New blog
        </button>
      </div>

      {/* Success message */}
      {notice && (
        <div className="mt-6 flex items-center justify-between rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{notice}</span>
          <button onClick={() => setNotice("")} aria-label="Dismiss" className="cursor-pointer font-bold">×</button>
        </div>
      )}

      {/* Error from a status change */}
      {setBlogStatus.isError && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {getBlogError(setBlogStatus.error)}
        </p>
      )}

      {/* Filter tabs */}
      <div className="mt-6 flex gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.label}
            onClick={() => changeFilter(tab.value)}
            className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${
              statusFilter === tab.value ? "bg-bluee text-white" : "bg-white text-blackk hover:bg-bluee/10"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="mt-5 overflow-x-auto rounded-2xl border border-blackk/5 bg-white shadow-[0_10px_30px_-18px_rgba(23,23,23,0.25)]">
        {isLoading && (
          <div className="space-y-3 p-5" aria-busy="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-grayy" />
            ))}
          </div>
        )}

        {isError && (
          <p role="alert" className="p-8 text-center text-red-600">{getBlogError(error)}</p>
        )}

        {!isLoading && !isError && blogs.length === 0 && (
          <p className="p-8 text-center text-blackk/60">No blogs found. Click "New blog" to write one.</p>
        )}

        {!isLoading && !isError && blogs.length > 0 && (
          <table className={`w-full min-w-[760px] text-left text-sm ${isFetching ? "opacity-70" : ""}`}>
            <thead className="border-b border-blackk/5 bg-grayy/60 text-xs uppercase tracking-wide text-blackk/60">
              <tr>
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {blogs.map((blog) => {
                // True only for the row whose status is being changed right now
                const isChangingStatus =
                  setBlogStatus.isPending && setBlogStatus.variables?.blogId === blog.blogId;

                return (
                  <tr key={blog.blogId} className="border-b border-blackk/5 last:border-0 hover:bg-bluee/5">
                    <td className="px-5 py-4 font-semibold text-bluee">{blog.blogId}</td>
                    <td className="max-w-[320px] px-5 py-4">
                      <p className="line-clamp-1 font-semibold text-blackk">{blog.title}</p>
                      <p className="line-clamp-1 text-xs text-blackk/50">/{blog.slug}</p>
                    </td>
                    <td className="px-5 py-4 text-blackk/70">{blog.category || "-"}</td>
                    <td className="px-5 py-4"><StatusBadge status={blog.status} /></td>
                    <td className="px-5 py-4 text-blackk/70">
                      {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {/* Only published blogs have a public page */}
                        {blog.status === "published" && (
                          <Link
                            href={`/blog/${blog.slug}`}
                            target="_blank"
                            className="cursor-pointer rounded-full border border-blackk/15 px-3 py-1.5 text-xs font-semibold text-blackk transition hover:bg-grayy"
                          >
                            View
                          </Link>
                        )}
                        <button
                          onClick={() => openEdit(blog.blogId)}
                          className="cursor-pointer rounded-full bg-bluee/10 px-3 py-1.5 text-xs font-semibold text-bluee transition hover:bg-bluee hover:text-white"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => toggleStatus(blog)}
                          disabled={isChangingStatus}
                          className="cursor-pointer rounded-full bg-yelloww/30 px-3 py-1.5 text-xs font-semibold text-blackk transition hover:bg-yelloww disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isChangingStatus ? "..." : blog.status === "published" ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          onClick={() => setDeleteTarget(blog)}
                          className="cursor-pointer rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {data && data.pages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            onClick={() => setPage((current) => current - 1)}
            disabled={page <= 1}
            className="cursor-pointer rounded-full border border-blackk/15 px-5 py-2 text-sm font-semibold transition hover:bg-grayy disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Previous
          </button>
          <span className="text-sm text-blackk/70">Page {data.page} of {data.pages}</span>
          <button
            onClick={() => setPage((current) => current + 1)}
            disabled={page >= data.pages}
            className="cursor-pointer rounded-full border border-blackk/15 px-5 py-2 text-sm font-semibold transition hover:bg-grayy disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}

      {/* Delete confirmation popup */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-blackk/50 p-5">
          <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <h3 className="text-lg font-bold text-blackk">Delete this blog?</h3>
            <p className="mt-2 text-sm text-blackk/70">
              "{deleteTarget.title}" (#{deleteTarget.blogId}) will be removed permanently. This cannot be undone.
            </p>
            {deleteBlog.isError && (
              <p role="alert" className="mt-3 text-sm text-red-600">{getBlogError(deleteBlog.error)}</p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-full border border-blackk/15 px-5 py-2.5 text-sm font-semibold hover:bg-grayy"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteBlog.isPending}
                className="cursor-pointer rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteBlog.isPending ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}