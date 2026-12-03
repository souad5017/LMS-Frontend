
import api from "./api";

const authConfig = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export function getCourses(token) {
  return api.get("/courses", token ? authConfig(token) : {});
}

export function getCourseById(id, token) {
  return api.get(
    `/courses/${id}`,
    token ? authConfig(token) : {}
  );
}

export function createCourse(courseData, token) {
  return api.post(
    "/courses",
    courseData,
    authConfig(token)
  );
}

export function updateCourse(id, courseData, token) {
  return api.patch(
    `/courses/${id}`,
    courseData,
    authConfig(token)
  );
}

export function publishCourse(id, token) {
  return api.patch(
    `/courses/${id}/publish`,
    {},
    authConfig(token)
  );
}

export function unpublishCourse(id, token) {
  return api.patch(
    `/courses/${id}/unpublish`,
    {},
    authConfig(token)
  );
}

export function archiveCourse(id, token) {
  return api.patch(
    `/courses/${id}/archived`,
    {},
    authConfig(token)
  );
}

export function getCourseModules(courseId) {
  return api.get(`/courses/${courseId}/modules`);
}

export function getModuleResources(moduleId) {
  return api.get(`/modules/${moduleId}/resources`);
}
