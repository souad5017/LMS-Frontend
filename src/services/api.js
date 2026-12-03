
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (!error.response) {
      error.status = 0;
      error.message = "Impossible de contacter le serveur. Vérifiez votre connexion.";
    } else {
      error.status = error.response.status;
      error.message =
        error.response.data?.message || "Something went wrong";
    }

    return Promise.reject(error);
  }
);

export default api;
