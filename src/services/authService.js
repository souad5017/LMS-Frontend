
import api from "./api";

export function login(credentials) {
  return api.post("/auth/login", credentials);
}

export function getProfile(token, signal) {
  return api.get("/profiles/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal,
  });
}
