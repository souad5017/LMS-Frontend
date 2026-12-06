
import { useState } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { loginUser, logout } from "./features/auth/authSlice";
import {
  usePublicCourses,
  useAdminCourses,
  useCourseMutation,
} from "./features/courses/courseQueries";

import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CoursesPage from "./pages/admin/CoursesPage";
import LearnerDashboard from "./pages/learner/LearnerDashboard";
import LearnerCoursesPage from "./pages/learner/CoursesPage";

import AppShell from "./components/layouts/AppShell";
import AdminLayout from "./components/layouts/AdminLayout";
import LearnerLayout from "./components/layouts/LearnerLayout";
import ProtectedView from "./components/guards/ProtectedView";
import { queryClient } from "./app/queryClient";
import HomePage from "./pages/public/HomePage";
import CatalogPage from "./pages/public/CatalogPage";
import CourseDetailPage from "./pages/public/CourseDetailPage";
import NotFoundPage from "./pages/public/NotFoundPage";
import LearningPlayer from "./pages/learner/LearningPlayer";
import { useMyEnrollments } from "./features/enrollments/enrollmentQueries";

function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, loading: authLoading, isAuthenticated } =
    useSelector((state) => state.auth);

  const [loginLoading, setLoginLoading] = useState(false);
  const [error, setError] = useState("");
const {
  data: myCourses = [],
  isLoading: myCoursesLoading,
} = useMyEnrollments(isAuthenticated && user?.role === "learner");

  // TanStack Query: public courses
  const {
    data: publicCourses = [],
    isLoading: publicLoading,
    error: publicError,
  } = usePublicCourses();

  // TanStack Query: admin courses
  const {
    data: adminCourses = [],
    isLoading: adminLoading,
    error: adminError,
  } = useAdminCourses(isAuthenticated && user?.role === "admin");

  // TanStack Query: course mutations
  const courseMutation = useCourseMutation();

  async function handleLogin(credentials) {
    try {
      setLoginLoading(true);
      setError("");

      const result = await dispatch(loginUser(credentials)).unwrap();

      if (result.user.role === "admin") {
        navigate("/admin");
      } else if (result.user.role === "learner") {
        navigate("/learner");
      } else if (result.user.role === "trainer") {
        navigate("/trainer/courses");
      }
    } catch (err) {
      setError(typeof err === "string" ? err : err?.message || "Login failed");
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    queryClient.clear();
    dispatch(logout());
  
    setError("");
    navigate("/login");
  }

  async function handleApiError(err) {
    if (err.status === 401) {
      localStorage.removeItem("token");
      queryClient.clear();
      dispatch(logout());
  
      setError("Session expired. Please login again.");
      navigate("/login");
      return;
    }

    setError(err.message || "Something went wrong");
  }

  async function handleCourseAction(action, id, data) {
    try {
      setError("");

      await courseMutation.mutateAsync({ action, id, data });
    } catch (err) {
      handleApiError(err);
    }
  }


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
            courses={publicCourses}
            loading={publicLoading}
            error={publicError?.message || ""}
          />
        }
      />

      <Route
        path="/courses"
        element={<CatalogPage courses={publicCourses} />}
      />

      <Route
        path="/courses/:courseId"
        element={<CourseDetailPage />}
      />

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

      {/* Admin */}
      <Route
        element={
          <ProtectedView allowedRoles={["admin"]}>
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
                courses={adminCourses}
                loading={adminLoading}
                error={adminError?.message || error}
                saving={courseMutation.isPending}
                onCreateCourse={(data) =>
                  handleCourseAction("create", null, data)
                }
                onUpdateCourse={(id, data) =>
                  handleCourseAction("update", id, data)
                }
                onPublishCourse={(id) =>
                  handleCourseAction("publish", id)
                }
                onUnpublishCourse={(id) =>
                  handleCourseAction("unpublish", id)
                }
                onArchiveCourse={(id) =>
                  handleCourseAction("archive", id)
                }
              />
            }
          />
        </Route>
      </Route>

      {/* Learner */}
      <Route
        element={
          <ProtectedView allowedRoles={["learner"]}>
            <AppShell user={user} onLogout={handleLogout} />
          </ProtectedView>
        }
      >
        <Route path="/learner" element={<LearnerLayout user={user} />}>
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

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
