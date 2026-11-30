import axiosInstance from "../../../../config/axiosConfig";

// server.js mein jis path pe consultation routes mount kiye hain, wahi yahan likho
const BASE = "/consultant";

export const consultationService = {
  // ---------- public ----------

  /**
   * Ek date ke saare slots
   * @param {string} date - "YYYY-MM-DD"
   * @returns slots list: [{ time: "10:00", available: true }, ...]
   */
  getSlots: async (date) => {
    const { data } = await axiosInstance.get(`${BASE}/slots`, { params: { date } });
    return data;
  },

  /**
   * Consultation book karo
   * @param {{
   *   name: string,
   *   email: string,
   *   date: string,            // "YYYY-MM-DD"
   *   slot: string,            // "HH:mm"
   *   mode?: "video" | "phone" | "in-person",
   *   phone?: string,
   *   company?: string,
   *   message?: string,
   *   serviceSlug?: string,
   *   serviceTitle?: string
   * }} payload
   */
  book: async (payload) => {
    const { data } = await axiosInstance.post(`${BASE}/book`, payload);
    return data;
  },

  // ---------- admin (cookie/JWT login chahiye) ----------

  /**
   * @param {{
   *   status?: "all" | "pending" | "confirmed" | "completed" | "cancelled" | "no_show",
   *   from?: string, to?: string,   // "YYYY-MM-DD"
   *   q?: string,
   *   page?: number, limit?: number,
   *   sort?: "startAt_desc" | "startAt_asc"
   * }} [params]
   */
  adminList: async (params = {}) => {
    const { data } = await axiosInstance.get(`${BASE}/admin`, { params });
    return data;
  },

  /** @param {string} id */
  adminGet: async (id) => {
    const { data } = await axiosInstance.get(`${BASE}/admin/${id}`);
    return data;
  },

  /**
   * Status badlo (pending -> confirmed/cancelled, confirmed -> completed/cancelled/no_show)
   * @param {string} id
   * @param {{ status: string, meetingLink?: string, cancelReason?: string, note?: string }} payload
   */
  adminUpdateStatus: async (id, payload) => {
    const { data } = await axiosInstance.patch(`${BASE}/admin/${id}/status`, payload);
    return data;
  },

  /**
   * Reschedule / meeting link / admin notes edit
   * @param {string} id
   * @param {{ date?: string, slot?: string, meetingLink?: string, adminNotes?: string }} payload
   */
  adminUpdate: async (id, payload) => {
    const { data } = await axiosInstance.patch(`${BASE}/admin/${id}`, payload);
    return data;
  },
};