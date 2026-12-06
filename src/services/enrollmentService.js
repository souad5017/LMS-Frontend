
import api from "./api";

// Get my enrollments
export function getMyEnrollments() {
  return api.get("/enrollments/me");
}

// Enroll in a course
export function enrollInCourse(courseId) {
  return api.post(`/enrollments/courses/${courseId}/enroll`, {});
}
