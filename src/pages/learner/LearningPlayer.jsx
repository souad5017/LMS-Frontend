import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
    getCourseProgression,
    completeModule,
    completeResource
} from "../../services/progressService";

import {
    getCourseById,
    getCourseModules,
    getModuleResources,
} from "../../services/courseService";

export default function LearningPlayer() {
    const { courseId } = useParams();
    const { token } = useAuth();

    const [course, setCourse] = useState(null);
    const [modules, setModules] = useState([]);
    const [resources, setResources] = useState({});
    const [progress, setProgress] = useState(null);
    const [completedResources, setCompletedResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [completing, setCompleting] = useState(false);

    async function loadLearningData() {
        try {
            setLoading(true);
            setError("");

            const [courseResponse, modulesResponse, progressResponse] =
                await Promise.all([
                    getCourseById(courseId, token),
                    getCourseModules(courseId),
                    getCourseProgression(courseId, token),
                ]);

            setCourse(courseResponse.data.course);
            setModules(modulesResponse.data.modules);
            const resourcesData = {};

            for (const module of modulesResponse.data.modules) {
                const response = await getModuleResources(module._id);
                resourcesData[module._id] = response.data.resources;
            }

            setResources(resourcesData);
            setProgress(progressResponse.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadLearningData();
    }, [courseId, token]);

    async function handleCompleteResource(resourceId) {
        try {
            setCompleting(true);
            setError("");

            const response = await completeResource(resourceId, token);

            setCompletedResources(
                response.data.progress.completedResources
            );

            const progressResponse = await getCourseProgression(courseId, token);
            setProgress(progressResponse.data);

        } catch (err) {
            setError(err.message);
        } finally {
            setCompleting(false);
        }
    }

    async function handleCompleteModule(moduleId) {
        try {
            setCompleting(true);
            setError("");

            await completeModule(moduleId, token);

            const response = await getCourseProgression(courseId, token);
            setProgress(response.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setCompleting(false);
        }
    }

    if (loading) return <p>Loading course...</p>;
    if (error) return <p role="alert">{error}</p>;
    if (!course || !progress) return null;

    return (
        <section>
            <h1>{course.title}</h1>

            <h2>Your Progress</h2>
            <p>{progress.percent}% completed</p>

            <progress
                value={progress.percent}
                max="100"
            />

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

                    const isAccessible = moduleProgress?.status === "accessible";
                    const isDone = moduleProgress?.status === "done";

                    return (
                        <article key={module._id}>
                            <h3>{module.title}</h3>
                            <h4>Resources</h4>

                            {(resources[module._id] || []).map((resource) => (
                                <div key={resource._id}>
                                    <h5>{resource.title}</h5>
                                    <p>{resource.description}</p>

                                    {resource.type === "video" && (
                                        <a href={resource.url} target="_blank" rel="noreferrer">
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
                                        onClick={() => handleCompleteResource(resource._id)}
                                        disabled={
                                            completing ||
                                            completedResources.includes(resource._id)
                                        }
                                    >
                                        {completedResources.includes(resource._id)
                                            ? "Completed ✓"
                                            : "Mark as completed"}
                                    </button>
                                </div>
                            ))}
                            {isDone ? (
                                <p>Completed ✓</p>
                            ) : isAccessible ? (
                                <>
                                    <p>Available</p>

                                    <button
                                        onClick={() => handleCompleteModule(module._id)}
                                        disabled={completing}
                                    >
                                        {completing ? "Completing..." : "Complete Module"}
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