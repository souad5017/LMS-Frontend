
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMyEnrollments,
  enrollInCourse,
} from "../../services/enrollmentService";

export const enrollmentKeys = {
  all: ["enrollments"],
  mine: () => [...enrollmentKeys.all, "mine"],
};

export function useMyEnrollments(enabled = true) {
  return useQuery({
    queryKey: enrollmentKeys.mine(),
    queryFn: async () => {
      const response = await getMyEnrollments();

      return response.data.enrollments
        .filter((enrollment) => enrollment.course)
        .map((enrollment) => enrollment.course);
    },
    enabled,
  });
}

export function useEnrollInCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (courseId) => enrollInCourse(courseId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: enrollmentKeys.all,
      });
    },
  });
}
