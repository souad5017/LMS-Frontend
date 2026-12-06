
import api from "./api";

// Get course progression
export function getCourseProgression(courseId) {
  return api.get(`/progress/courses/${courseId}`);
}

// Complete module
export function completeModule(moduleId) {
  return api.post(`/progress/modules/${moduleId}/complete`, {});
}

// View resource
export function getResource(resourceId) {
  return api.get(`/progress/resources/${resourceId}/view`);
}

// Complete resource
export function completeResource(resourceId) {
  return api.post(`/progress/resources/${resourceId}/complete`, {});
}
