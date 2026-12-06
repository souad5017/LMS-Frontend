
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import {
  getCourseById,
  getCourseModules
} from "../../services/courseService";

import {
  getMyEnrollments,
  enrollInCourse
} from "../../services/enrollmentService";

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const { user, token, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const [isEnrolled, setIsEnrolled] = useState(false);
  const [checkingEnrollment, setCheckingEnrollment] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollmentError, setEnrollmentError] = useState("");

  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCourse() {
      try {
        setLoading(true);
        setError("");

        const [courseResponse, modulesResponse] = await Promise.all([
          getCourseById(courseId),
          getCourseModules(courseId)
        ]);

        setCourse(courseResponse.data.course);
        setModules(modulesResponse.data.modules);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadCourse();
  }, [courseId]);

  useEffect(() => {
    async function checkEnrollment() {
      if (!isAuthenticated || user?.role !== "learner") {
        setCheckingEnrollment(false);
        return;
      }

      try {
        setCheckingEnrollment(true);

        const response = await getMyEnrollments(token);
        const enrollments = response.data.enrollments;

        const enrolled = enrollments.some(
          (item) =>
            String(item.course?._id || item.course) === courseId &&
            item.status === "active"
        );

        setIsEnrolled(enrolled);
      } catch (err) {
        setEnrollmentError(err.message);
      } finally {
        setCheckingEnrollment(false);
      }
    }

    checkEnrollment();
  }, [courseId, isAuthenticated, user, token]);

  async function handleEnroll() {
    try {
      setEnrolling(true);
      setEnrollmentError("");

      await enrollInCourse(courseId, token);

      setIsEnrolled(true);
    } catch (err) {
      setEnrollmentError(err.message);
    } finally {
      setEnrolling(false);
    }
  }

  if (loading) return <p>Loading...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!course) return <p>Course not found.</p>;

  return (
    <div>
      <h1>{course.title}</h1>
      <p>{course.description}</p>

      <p>Level: {course.level}</p>
      <p>Category: {course.category}</p>
      <p>Duration: {course.estimatedDuration} hours</p>

      <h3>Objectives</h3>
      <ul>
        {course.objectives?.map((objective, index) => (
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

      {enrollmentError && (
        <p role="alert">{enrollmentError}</p>
      )}

      {!isAuthenticated && (
        <button onClick={() => navigate("/login")}>
          Login to Enroll
        </button>
      )}

      {isAuthenticated && user?.role === "learner" && (
        checkingEnrollment ? (
          <p>Checking enrollment...</p>
        ) : isEnrolled ? (
          <button
            onClick={() => navigate(`/learner/learn/${courseId}`)}
          >
            Continue Learning
          </button>
        ) : (
          <button onClick={handleEnroll} disabled={enrolling}>
            {enrolling ? "Enrolling..." : "Enroll Now"}
          </button>
        )
      )}
    </div>
  );
}
