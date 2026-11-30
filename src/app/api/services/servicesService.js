import axiosInstance from "../../../../config/axiosConfig";

const unwrap = (body) => body?.data ?? body;

const SERVICE_EDIT_FIELDS = [
  "slug",
  "title",
  "tagline",
  "bannerImage",
  "metaTitle",
  "metaDescription",
  "introHtml",
];

const ITEM_EDIT_FIELDS = ["title", "description", "contentHtml"];

// NEW: fields allowed when creating a sub-service item.
// "slug" is optional, include it only if your backend accepts a custom slug on create.
const ITEM_CREATE_FIELDS = ["slug", "title", "description", "contentHtml"];

const pickFields = (body = {}, allowed) =>
  allowed.reduce((acc, key) => {
    if (body[key] !== undefined) acc[key] = body[key];
    return acc;
  }, {});

export const serviceService = {
  getAll: async () => {
    const { data } = await axiosInstance.get("/services");
    return unwrap(data);
  },

  getSummaries: async () => {
    const { data } = await axiosInstance.get("/services", { params: { summary: true } });
    return unwrap(data);
  },

  /**
   * Ek category + previous/next navigation
   * @param {string} slug
   * @returns {Promise<{ service: object, previous: object, next: object }>}
   */
  getBySlug: async (slug) => {
    const { data } = await axiosInstance.get(`/services/${encodeURIComponent(slug)}`);
    return unwrap(data);
  },

  /**
   * Category edit ke liye (number aur slug backend mein locked hain)
   * @param {string} slug
   * @param {object} payload - { title, tagline, bannerImage, metaTitle, metaDescription, introHtml }
   */
  update: async (slug, payload) => {
    const body = pickFields(payload, SERVICE_EDIT_FIELDS);
    const { data } = await axiosInstance.put(`/services/${encodeURIComponent(slug)}`, body);
    return unwrap(data);
  },

  /**
   * Sub-service item edit ke liye
   * @param {string} slug
   * @param {string} itemSlug
   * @param {object} payload - { title, description, contentHtml }
   */
  updateItem: async (slug, itemSlug, payload) => {
    const body = pickFields(payload, ITEM_EDIT_FIELDS);
    const { data } = await axiosInstance.put(
      `/services/${encodeURIComponent(slug)}/items/${encodeURIComponent(itemSlug)}`,
      body
    );
    return unwrap(data);
  },

  /**
   * NEW: Add a new sub-service item inside a category
   * Step 1: keep only the allowed fields from the payload
   * Step 2: POST them to /services/:slug/items
   * Step 3: return the created item from the response
   * @param {string} slug - the category slug the item will be added to
   * @param {object} payload - { slug?, title, description, contentHtml }
   */
  createItem: async (slug, payload) => {
    const body = pickFields(payload, ITEM_CREATE_FIELDS);
    const { data } = await axiosInstance.post(
      `/services/${encodeURIComponent(slug)}/items`,
      body
    );
    return unwrap(data);
  },

  /**
   * NEW: Delete a sub-service item from a category
   * Step 1: build the URL from the category slug and the item slug
   * Step 2: send a DELETE request
   * Step 3: return whatever the backend responds with (usually a success message)
   * @param {string} slug - the category slug
   * @param {string} itemSlug - the slug of the item to delete
   */
  deleteItem: async (slug, itemSlug) => {
    const { data } = await axiosInstance.delete(
      `/services/${encodeURIComponent(slug)}/items/${encodeURIComponent(itemSlug)}`
    );
    return unwrap(data);
  },
};