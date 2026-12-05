import api from "./api";

export const resumeService = {
  upload: formData =>
    api.post("/resumes/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }),

  list: () => api.get("/resumes/my-resumes"),

  get: id => api.get(`/resumes/${id}`),

  analyze: id => api.post(`/resumes/${id}/analyze`),

  remove: id => api.delete(`/resumes/${id}`)
};