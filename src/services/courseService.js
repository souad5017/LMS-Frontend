
import api from "./api";

// Get all courses
export function getCourses() {
  return api.get("/courses");
}

// Get one course
export function getCourseById(id) {
  return api.get(`/courses/${id}`);
}

// Create course
export function createCourse(courseData) {
  return api.post("/courses", courseData);
}

// Update course
export function updateCourse(id, courseData) {
  return api.patch(`/courses/${id}`, courseData);
}

// Publish course
export function publishCourse(id) {
  return api.patch(`/courses/${id}/publish`, {});
}

// Unpublish course
export function unpublishCourse(id) {
  return api.patch(`/courses/${id}/unpublish`, {});
}

// Archive course
export function archiveCourse(id) {
  return api.patch(`/courses/${id}/archived`, {});
}

// Get course modules
export function getCourseModules(courseId) {
  return api.get(`/courses/${courseId}/modules`);
}

// Get module resources
export function getModuleResources(moduleId) {
  return api.get(`/modules/${moduleId}/resources`);
}
