import api from "./api";

export const groupDiscussionService = {
  start: (data) => api.post("/group-discussions/start", data),
  get: (id) => api.get(`/group-discussions/${id}`),
  history: () => api.get("/group-discussions/history"),
  addTurn: (id, text) => api.post(`/group-discussions/${id}/turn`, { text }),
  complete: (id) => api.post(`/group-discussions/${id}/complete`)
};