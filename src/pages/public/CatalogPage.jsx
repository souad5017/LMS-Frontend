import { useState } from "react";
import { Link } from "react-router-dom";

export default function CatalogPage({ courses }) {
    const [search, setSearch] = useState("");
    const [modules, setModules] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [selectedLevel, setSelectedLevel] = useState("all");
    const [sortBy, setSortBy] = useState("newest");

    const searchEvent = (e) => setSearch(e.target.value)
    // console.log(search)
    const categories = [
        ...new Set(courses.map((course) => course.category).filter(Boolean))
    ];

    const filteredCourses = courses.filter((course) => {
        const matchesSearch = course.title
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesCategory =
            selectedCategory === "all" ||
            course.category === selectedCategory;

        const matchesLevel =
            selectedLevel === "all" ||
            course.level === selectedLevel;

        return matchesSearch && matchesCategory && matchesLevel;
    });
    const sortedCourses = [...filteredCourses].sort((a, b) => {
        if (sortBy === "newest") {
            return new Date(b.createdAt) - new Date(a.createdAt);
        }

        if (sortBy === "oldest") {
            return new Date(a.createdAt) - new Date(b.createdAt);
        }

        if (sortBy === "popular") {
            return (b.enrollmentCount || 0) - (a.enrollmentCount || 0);
        }

        return 0;
    });

    return (
        <>
            <input
                type="text"
                placeholder="Search courses..."
                value={search}
                onChange={searchEvent}
            />
            <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
            >
                <option value="all">All categories</option>

                {categories.map((category) => (
                    <option key={category} value={category}>
                        {category}
                    </option>
                ))}
            </select>
            <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
            >
                <option value="all">All levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
            </select>
            <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
            >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="popular">Most popular</option>
            </select>
            {filteredCourses.length === 0 && (
                <p>No courses found.</p>
            )}
            {sortedCourses.map((course) => (
                <div key={course._id}>
                    <h3>{course.title}</h3>
                    <p>{course.description}</p>
                    <Link to={`/courses/${course._id}`}>
                        View details
                    </Link>
                </div>
            ))}
        </>
    )
}