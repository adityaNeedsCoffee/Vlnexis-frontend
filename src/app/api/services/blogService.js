import axiosInstance from "../../../../config/axiosConfig";

// These must match the paths mounted in app.js:
// app.use('/api/blogs', ...)        -> public routes
// app.use('/api/admin/blogs', ...)  -> admin routes
// ("/api" is not written here because axiosInstance already adds it, same as consultationService)
const PUBLIC_BASE = "/blogs";
const ADMIN_BASE = "/admin/blogs";

export const blogService = {
  // ---------- public (no login needed, published blogs only) ----------

  /**
   * List of published blogs for the /blog page
   * @param {{ page?: number, limit?: number, category?: string }} [params]
   * @returns {{ success, data: { items: [...], total, page, pages } }}
   * Note: `items` do not include the heavy `content` field, only card data.
   */
  getAll: async (params = {}) => {
    const { data } = await axiosInstance.get(PUBLIC_BASE, { params });
    return data;
  },

  /**
   * One published blog by its slug, for /blog/[slug]
   * @param {string} slug - for example "my-first-blog"
   * @returns {{ success, data: { blogId, title, slug, content, ... } }}
   */
  getBySlug: async (slug) => {
    const { data } = await axiosInstance.get(`${PUBLIC_BASE}/${slug}`);
    return data;
  },

  // ---------- admin (cookie/JWT login needed, role must be admin) ----------

  /**
   * All blogs including drafts, for the admin table
   * @param {{ page?: number, limit?: number, status?: "draft" | "published" }} [params]
   * @returns {{ success, data: { items: [...], total, page, pages } }}
   */
  adminList: async (params = {}) => {
    const { data } = await axiosInstance.get(ADMIN_BASE, { params });
    return data;
  },

  /**
   * One blog (any status) to fill the edit form
   * @param {number} blogId - the blog number: 1, 2, 3...
   */
  adminGet: async (blogId) => {
    const { data } = await axiosInstance.get(`${ADMIN_BASE}/${blogId}`);
    return data;
  },

  /**
   * Create a blog. blogId, slug (if empty) and author are set by the backend.
   * @param {{
   *   title: string,
   *   content: string,            // HTML with inline CSS
   *   slug?: string,              // optional, built from the title if empty
   *   excerpt?: string,           // max 300 characters
   *   coverImage?: string,        // image URL
   *   category?: string,
   *   tags?: string[],
   *   status?: "draft" | "published",
   *   metaTitle?: string,
   *   metaDescription?: string
   * }} payload
   * @returns {{ success, message, data: { blogId, slug, ... } }}
   */
  adminCreate: async (payload) => {
    const { data } = await axiosInstance.post(ADMIN_BASE, payload);
    return data;
  },

  /**
   * Update a blog. Send only the fields that changed. blogId cannot be changed.
   * @param {number} blogId
   * @param {{
   *   title?: string, content?: string, slug?: string, excerpt?: string,
   *   coverImage?: string, category?: string, tags?: string[],
   *   status?: "draft" | "published", metaTitle?: string, metaDescription?: string
   * }} payload
   */
  adminUpdate: async (blogId, payload) => {
    const { data } = await axiosInstance.put(`${ADMIN_BASE}/${blogId}`, payload);
    return data;
  },

  /**
   * Publish or unpublish quickly (without opening the full form)
   * @param {number} blogId
   * @param {"draft" | "published"} status
   */
  adminSetStatus: async (blogId, status) => {
    const { data } = await axiosInstance.put(`${ADMIN_BASE}/${blogId}`, { status });
    return data;
  },

  /** @param {number} blogId */
  adminDelete: async (blogId) => {
    const { data } = await axiosInstance.delete(`${ADMIN_BASE}/${blogId}`);
    return data;
  },
};