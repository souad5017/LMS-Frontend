import { Link } from "react-router-dom";
import FeaturedCourses from "../../components/courses/FeaturedCourses";

function HomePage({ courses, loading, error }) {
    return (
        <main>
            <section>
                <h1>Welcome to EduLearn LMS</h1>
                <p>
                    Learn new skills and develop your knowledge with our courses.
                </p>
                <Link to="/courses">
                    Explore Courses
                </Link>
            </section>
            <FeaturedCourses
                courses={courses}
                loading={loading}
                error={error}
            />
        </main>
    );
}

export default HomePage;