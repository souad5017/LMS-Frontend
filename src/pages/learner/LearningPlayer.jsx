
import { useQuery, useQueries, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";

import {
    getCourseProgression,
    completeModule,
    completeResource,
} from "../../services/progressService";

import {
    getCourseById,
    getCourseModules,
    getModuleResources,
} from "../../services/courseService";

export default function LearningPlayer() {
    const { courseId } = useParams();
    const token = useSelector((state) => state.auth.token);
    const queryClient = useQueryClient();

    const progressKey = ["progress", courseId];

    // Course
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
        enabled: !!token && !!courseId,
    });

    // Modules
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
        enabled: !!token && !!courseId,
    });

    // Progress
    const {
        data: progress,
        isLoading: progressLoading,
        error: progressError,
    } = useQuery({
        queryKey: progressKey,
        queryFn: async () => {
            const response = await getCourseProgression(courseId);
            return response.data;
        },
        enabled: !!token && !!courseId,
    });

    // Resources for each module
    const resourceQueries = useQueries({
        queries: modules.map((module) => ({
            queryKey: ["modules", module._id, "resources"],
            queryFn: async () => {
                const response = await getModuleResources(module._id);
                return response.data.resources;
            },
            enabled: !!token,
        })),
    });

    const resources = Object.fromEntries(
        modules.map((module, index) => [
            module._id,
            resourceQueries[index]?.data || [],
        ])
    );

    const resourcesLoading = resourceQueries.some(
        (query) => query.isLoading
    );

    const resourcesError = resourceQueries.find(
        (query) => query.error
    )?.error;

    // Complete resource
    const resourceMutation = useMutation({
        mutationFn: (resourceId) => completeResource(resourceId),

        onSuccess: (response) => {
            const completed = response.data.progress.completedResources;

            queryClient.setQueryData(progressKey, (previous) => ({
                ...previous,
                completedResources: completed,
            }));

            queryClient.invalidateQueries({
                queryKey: progressKey,
            });
        },
    });

    // Complete module
    const moduleMutation = useMutation({
        mutationFn: (moduleId) => completeModule(moduleId),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: progressKey,
            });
        },
    });

    const completedResources = progress?.completedResources || [];

    const completing =
        resourceMutation.isPending || moduleMutation.isPending;

    async function handleCompleteResource(resourceId) {
        await resourceMutation.mutateAsync(resourceId);
    }

    async function handleCompleteModule(moduleId) {
        await moduleMutation.mutateAsync(moduleId);
    }

    if (
        courseLoading ||
        modulesLoading ||
        progressLoading ||
        resourcesLoading
    ) {
        return <p>Loading course...</p>;
    }

    const error =
        courseError ||
        modulesError ||
        progressError ||
        resourcesError ||
        resourceMutation.error ||
        moduleMutation.error;

    if (error) {
        return <p role="alert">{error.message}</p>;
    }

    if (!course || !progress) return null;

    return (
        <section>
            <h1>{course.title}</h1>

            <h2>Your Progress</h2>
            <p>{progress.percent}% completed</p>

            <progress value={progress.percent} max="100" />

            <p>
                Completed Resources: {progress.completedResourcesCount}
            </p>

            <h2>Course Modules</h2>

            {[...modules]
                .sort((a, b) => a.position - b.position)
                .map((module) => {
                    const moduleProgress = progress.modules.find(
                        (item) => item.id === module._id
                    );

                    const isAccessible =
                        moduleProgress?.status === "accessible";

                    const isDone = moduleProgress?.status === "done";

                    return (
                        <article key={module._id}>
                            <h3>{module.title}</h3>
                            <h4>Resources</h4>

                            {(resources[module._id] || []).map((resource) => {
                                const isCompleted = completedResources.some(
                                    (id) => String(id) === String(resource._id)
                                );

                                return (
                                    <div key={resource._id}>
                                        <h5>{resource.title}</h5>
                                        <p>{resource.description}</p>

                                        {resource.type === "video" && (
                                            <a
                                                href={resource.url}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                Watch Video
                                            </a>
                                        )}

                                        {resource.type === "pdf" && (
                                            <a
                                                href={`${import.meta.env.VITE_API_URL.replace("/api", "")}/${resource.file.path}`}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                Open PDF
                                            </a>
                                        )}

                                        <button
                                            onClick={() =>
                                                handleCompleteResource(resource._id)
                                            }
                                            disabled={completing || isCompleted}
                                        >
                                            {isCompleted
                                                ? "Completed ✓"
                                                : "Mark as completed"}
                                        </button>
                                    </div>
                                );
                            })}

                            {isDone ? (
                                <p>Completed ✓</p>
                            ) : isAccessible ? (
                                <>
                                    <p>Available</p>

                                    <button
                                        onClick={() =>
                                            handleCompleteModule(module._id)
                                        }
                                        disabled={completing}
                                    >
                                        {moduleMutation.isPending
                                            ? "Completing..."
                                            : "Complete Module"}
                                    </button>
                                </>
                            ) : (
                                <p>Locked 🔒</p>
                            )}
                        </article>
                    );
                })}
        </section>
    );
}
