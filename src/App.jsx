
import { useState, useEffect } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CoursesPage from "./pages/admin/CoursesPage";
import LearnerDashboard from "./pages/learner/LearnerDashboard";
import LearnerCoursesPage from "./pages/learner/CoursesPage";

import AppShell from "./components/layouts/AppShell";
import AdminLayout from "./components/layouts/AdminLayout";
import LearnerLayout from "./components/layouts/LearnerLayout";
import ProtectedView from "./components/guards/ProtectedView";

import HomePage from "./pages/public/HomePage";
import CatalogPage from "./pages/public/CatalogPage";
import CourseDetailPage from "./pages/public/CourseDetailPage";
import NotFoundPage from "./pages/public/NotFoundPage";
import LearningPlayer from "./pages/learner/LearningPlayer";

import { useAuth } from "./context/AuthContext";

import {
  login as loginRequest,
  getProfile
} from "./services/authService";
import { getMyEnrollments } from "./services/enrollmentService";
import {
  getCourses,
  createCourse,
  updateCourse,
  publishCourse,
  unpublishCourse,
  archiveCourse
} from "./services/courseService";

function App() {
  const {
    user,
    token,
    login: saveSession,
    logout,
    loading: authLoading,
    isAuthenticated,
  } = useAuth();
  const navigate = useNavigate();

  const [loginLoading, setLoginLoading] = useState(false);
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);

  const [courses, setCourses] = useState([]);
  const [myCourses, setMyCourses] = useState([]);

  const [coursesLoading, setCoursesLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [coursesError, setCoursesError] = useState("");
  const [myCoursesLoading, setMyCoursesLoading] = useState(false);

  function handleApiError(err) {
    if (err.status === 401) {
      logout();
      setCourses([]);
      setMyCourses([]);
      setError("Session expired. Please login again.");
      setForbidden(false);
      return;
    }

    if (err.status === 403) {
      setForbidden(true);
      setError("Accès refusé");
      return;
    }

    setError(err.message);
  }

  async function handleLogin(credentials) {
    setLoginLoading(true);
    setError("");

    try {
      const loginResponse = await loginRequest(credentials);

      const accessToken = loginResponse.token;

      const profileResponse = await getProfile(accessToken);

      const currentUser = profileResponse.data.user;

      saveSession(currentUser, accessToken);

      setError("");
      setForbidden(false);

      if (currentUser.role === "admin") {
        navigate("/admin");
      }

      if (currentUser.role === "learner") {
        navigate("/learner");
      }

      if (currentUser.role === "trainer") {
        navigate("/trainer/courses");
      }
    } catch (err) {
      handleApiError(err);
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    logout();
    setCourses([]);
    setMyCourses([]);
    setError("");
    setForbidden(false);
  }

  async function refreshCourses() {
    try {
      setCoursesLoading(true);
      setCoursesError("");

      const response = await getCourses(token);
      setCourses(response.data.courses);
    } catch (err) {
      handleApiError(err);
      setCoursesError(err.message);
    } finally {
      setCoursesLoading(false);
    }
  }

  async function handleCourseAction(action) {
    try {
      setSaving(true);
      setError("");

      await action();
      await refreshCourses();
    } catch (err) {
      handleApiError(err);
    } finally {
      setSaving(false);
    }
  }

  async function loadPublicCourses() {
    try {
      setCoursesLoading(true);
      setCoursesError("");

      const response = await getCourses();

      setCourses(response.data.courses);
    } catch (err) {
      setCoursesError(err.message);
    } finally {
      setCoursesLoading(false);
    }
  }

  useEffect(() => {
    loadPublicCourses();
  }, []);

  const session = isAuthenticated ? { user, token } : null;
  useEffect(() => {
    if (authLoading || !isAuthenticated) return;

    async function loadUserData() {
      try {
        if (user.role === "admin") {
          const response = await getCourses(token);
          setCourses(response.data.courses);
        }

        if (user.role === "learner") {
          setMyCoursesLoading(true);

          try {
            const response = await getMyEnrollments(token);

            setMyCourses(
              response.data.enrollments
                .filter((enrollment) => enrollment.course)
                .map((enrollment) => enrollment.course)
            );
          } finally {
            setMyCoursesLoading(false);
          }
        }
      } catch (err) {
        handleApiError(err);
      }
    }

    loadUserData();
  }, [authLoading, isAuthenticated, user, token]);

  if (authLoading) {
    return <p>Loading...</p>;
  }

  return (
    <Routes>
      {/* Public */}
      <Route
        path="/"
        element={
          <HomePage
            courses={courses}
            loading={coursesLoading}
            error={coursesError}
          />
        }
      />

      <Route
        path="/courses"
        element={<CatalogPage courses={courses} />}
      />

      <Route path="/courses/:courseId" element={<CourseDetailPage />} />

      <Route
        path="/login"
        element={
          <LoginPage
            onLogin={handleLogin}
            loading={loginLoading}
            error={error}
          />
        }
      />

      <Route path="*" element={<NotFoundPage />} />

      {/* Admin */}
      <Route
        element={
          <ProtectedView
            session={session}
            allowedRoles={["admin"]}
          >
            <AppShell user={user} onLogout={handleLogout} />
          </ProtectedView>
        }
      >
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />

          <Route
            path="courses"
            element={
              <CoursesPage
                courses={courses}
                loading={coursesLoading}
                error={coursesError}
                saving={saving}
                onCreateCourse={(data) =>
                  handleCourseAction(() =>
                    createCourse(data, token)
                  )
                }
                onUpdateCourse={(id, data) =>
                  handleCourseAction(() =>
                    updateCourse(id, data, token)
                  )
                }
                onPublishCourse={(id) =>
                  handleCourseAction(() =>
                    publishCourse(id, token)
                  )
                }
                onUnpublishCourse={(id) =>
                  handleCourseAction(() =>
                    unpublishCourse(id, token)
                  )
                }
                onArchiveCourse={(id) =>
                  handleCourseAction(() =>
                    archiveCourse(id, token)
                  )
                }
              />
            }
          />
        </Route>
      </Route>

      {/* Trainer */}

      {/* Learner */}
      <Route
        element={
          <ProtectedView
            session={session}
            allowedRoles={["learner"]}
          >
            <AppShell user={user} onLogout={handleLogout} />
          </ProtectedView>
        }
      >
        <Route
          path="/learner"
          element={<LearnerLayout user={user} />}
        >
          <Route
            index
            element={<LearnerDashboard user={user} />}
          />

          <Route
            path="courses"
            element={
              <LearnerCoursesPage
                courses={myCourses}
                loading={myCoursesLoading}
                error={error}
              />
            }
          />
          <Route
            path="learn/:courseId"
            element={<LearningPlayer />}
          />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
