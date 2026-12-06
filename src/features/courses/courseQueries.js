
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getCourses,
  createCourse,
  updateCourse,
  publishCourse,
  unpublishCourse,
  archiveCourse,
} from "../../services/courseService";

export const courseKeys = {
  all: ["courses"],
  public: () => [...courseKeys.all, "public"],
  admin: () => [...courseKeys.all, "admin"],
};

export function usePublicCourses() {
  return useQuery({
    queryKey: courseKeys.public(),
    queryFn: async () => {
      const response = await getCourses();
      return response.data.courses;
    },
  });
}

export function useAdminCourses(enabled = true) {
  return useQuery({
    queryKey: courseKeys.admin(),
    queryFn: async () => {
      const response = await getCourses();
      return response.data.courses;
    },
    enabled,
  });
}

export function useCourseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ action, id, data }) => {
      switch (action) {
        case "create":
          return createCourse(data);

        case "update":
          return updateCourse(id, data);

        case "publish":
          return publishCourse(id);

        case "unpublish":
          return unpublishCourse(id);

        case "archive":
          return archiveCourse(id);

        default:
          throw new Error("Unknown course action");
      }
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: courseKeys.all,
      });
    },
  });
}
