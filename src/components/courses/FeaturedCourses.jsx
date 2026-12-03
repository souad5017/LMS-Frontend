import { Link } from "react-router-dom";

function FeaturedCourses({ courses, loading, error }) {
  if (loading) {
    return <p>Loading courses...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!courses || courses.length === 0) {
    return <p>No featured courses available.</p>;
  }

  return (
    <section>
      <Link to="/courses">
        View All Courses
      </Link>
      <h2>Featured Courses</h2>

      {courses.slice(0, 3).map((course) => (
        <div key={course._id}>
          <h3>{course.title}</h3>
          <p>{course.description}</p>
        </div>
      ))}
    </section>
  );
}

export default FeaturedCourses;