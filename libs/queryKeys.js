export const contactKeys = {
  all: ["contact"],
  send: () => [...contactKeys.all, "send"],
};



export const serviceKeys = {
  all: ["services"],
  list: () => [...serviceKeys.all, "list"],
  summaries: () => [...serviceKeys.all, "summaries"],
  detail: (slug) => [...serviceKeys.all, "detail", slug],
};
 

export const userKeys = {
  all: ["users"],
  me: () => [...userKeys.all, "me"],
  list: () => [...userKeys.all, "list"],
};


export const consultationKeys = {
  all: ["consultation"],
  slots: () => [...consultationKeys.all, "slots"],
  slotsByDate: (date) => [...consultationKeys.slots(), date],
  admin: () => [...consultationKeys.all, "admin"],
  adminList: (params) => [...consultationKeys.admin(), "list", params],
  adminDetail: (id) => [...consultationKeys.admin(), "detail", id],

  // NEW: availability
  availability: () => [...consultationKeys.admin(), "availability"],
  calendar: (month) => [...consultationKeys.availability(), "calendar", month],
};