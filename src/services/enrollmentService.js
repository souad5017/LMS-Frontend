
import api from "./api";

const authConfig = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export function getMyEnrollments(token) {
  return api.get("/enrollments/me", authConfig(token));
}

export function enrollInCourse(courseId, token) {
  return api.post(
    `/enrollments/courses/${courseId}/enroll`,
    {},
    authConfig(token)
  );
}
