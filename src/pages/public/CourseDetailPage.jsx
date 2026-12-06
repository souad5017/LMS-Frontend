
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";

import {
    getCourseById,
    getCourseModules,
} from "../../services/courseService";

import { getMyEnrollments } from "../../services/enrollmentService";

import { useEnrollInCourse } from "../../features/enrollments/enrollmentQueries";

export default function CourseDetailPage() {
    const { courseId } = useParams();
    const navigate = useNavigate();

    const { user, isAuthenticated } = useSelector(
        (state) => state.auth
    );

    const isLearner = isAuthenticated && user?.role === "learner";

    // Fetch course
    const {
        data: course,
        isLoading: courseLoading,
        error: courseError,
    } = useQuery({
        queryKey: ["courses", "detail", courseId],
        queryFn: async () => {
            const response = await getCourseById(courseId);
            return response.data.course;
        },
        enabled: !!courseId,
    });

    // Fetch modules
    const {
        data: modules = [],
        isLoading: modulesLoading,
        error: modulesError,
    } = useQuery({
        queryKey: ["courses", courseId, "modules"],
        queryFn: async () => {
            const response = await getCourseModules(courseId);
            return response.data.modules;
        },
        enabled: !!courseId,
    });

    // Check enrollment
    const {
        data: isEnrolled = false,
        isLoading: checkingEnrollment,
        error: enrollmentError,
    } = useQuery({
        queryKey: ["enrollments", "mine", "course", courseId],
        queryFn: async () => {
            const response = await getMyEnrollments();

            return response.data.enrollments.some(
                (item) =>
                    String(item.course?._id || item.course) === courseId &&
                    item.status === "active"
            );
        },
        enabled: isLearner,
    });

    // Enroll mutation
    const enrollMutation = useEnrollInCourse();

    async function handleEnroll() {
        try {
            await enrollMutation.mutateAsync(courseId);
        } catch (error) {
            console.error("Enrollment failed:", error);
        }
    }

    if (courseLoading || modulesLoading) {
        return <p>Loading...</p>;
    }

    if (courseError) {
        return <p>{courseError.message}</p>;
    }

    if (modulesError) {
        return <p>{modulesError.message}</p>;
    }

    if (!course) {
        return <p>Course not found.</p>;
    }

    return (
        <div>
            <h1>{course.title}</h1>
            <p>{course.description}</p>

            <p>Level: {course.level}</p>
            <p>Category: {course.category}</p>
            <p>Duration: {course.estimatedDuration} hours</p>

            <h3>Objectives</h3>
            <ul>
                {course.objectives.map((objective, index) => (
                    <li key={index}>{objective}</li>
                ))}
            </ul>

            <h2>Course Modules</h2>

            {modules.length === 0 && <p>No modules available.</p>}

            {modules.map((module) => (
                <div key={module._id}>
                    <h3>
                        Module {module.position}: {module.title}
                    </h3>

                    <p>{module.description}</p>
                    <p>Duration: {module.estimatedDuration} hours</p>
                    <p>Status: {module.status}</p>
                </div>
            ))}

            {!isAuthenticated && (
                <button onClick={() => navigate("/login")}>
                    Login to Enroll
                </button>
            )}

            {isLearner && (
                checkingEnrollment ? (
                    <p>Checking enrollment...</p>
                ) : enrollmentError ? (
                    <p>{enrollmentError.message}</p>
                ) : isEnrolled ? (
                    <button
                        onClick={() => navigate(`/learner/learn/${courseId}`)}
                    >
                        Continue Learning
                    </button>
                ) : (
                    <button
                        onClick={handleEnroll}
                        disabled={enrollMutation.isPending}
                    >
                        {enrollMutation.isPending ? "Enrolling..." : "Enroll Now"}
                    </button>
                )
            )}

            {enrollMutation.isError && (
                <p>{enrollMutation.error.message}</p>
            )}
        </div>
    );
}
