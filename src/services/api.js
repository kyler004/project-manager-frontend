import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const login = async (username, password) => {
  // Note: The auth endpoint is at /api-auth-token/ (root level), not under /api/
  // So we use a relative path that goes up one level or an absolute path.
  // Since baseURL is .../api, we can overwrite baseURL for this request or use absolute URL.
  const response = await axios.post("http://localhost:8000/api-auth-token/", {
    username,
    password,
  });
  if (response.data.token) {
    localStorage.setItem("token", response.data.token);
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem("token");
};

export const createProject = (data) => api.post("/projects/", data);
export const updateProject = (id, data) => api.patch(`/projects/${id}/`, data);
export const deleteProject = (id) => api.delete(`/projects/${id}/`);

export const createTask = (data) => api.post("/tasks/", data);
export const updateTask = (id, data) => api.patch(`/tasks/${id}/`, data);
export const deleteTask = (id) => api.delete(`/tasks/${id}/`);

export default api;
