import api from "./api";

const authConfig = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export function getCourseProgression(courseId, token) {
  return api.get(
    `/progress/courses/${courseId}`,
    authConfig(token)
  );
}

export function completeModule(moduleId, token) {
  return api.post(
    `/progress/modules/${moduleId}/complete`,
    {},
    authConfig(token)
  );
}

export function getResource(resourceId, token) {
  return api.get(
    `/progress/resources/${resourceId}/view`,
    authConfig(token)
  );
}

export function completeResource(resourceId, token) {
  return api.post(
    `/progress/resources/${resourceId}/complete`,
    {},
    authConfig(token)
  );
}