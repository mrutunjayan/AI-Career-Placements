import api from "./api";

export const jobService = {
  list: params => api.get("/jobs", { params }),

  get: id => api.get(`/jobs/${id}`),

  create: data => api.post("/jobs", data),

  update: (id, data) => api.put(`/jobs/${id}`, data),

  remove: id => api.delete(`/jobs/${id}`),

  apply: data => api.post("/applications/apply", data),

  myApplications: () => api.get("/applications/my-applications")
};