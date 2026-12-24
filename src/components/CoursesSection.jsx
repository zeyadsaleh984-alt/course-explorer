import CourseCard from "./coursecard";
import { useNavigate } from "react-router";

function CoursesSection({
  search,
  setSearch,
  categories,
  category,
  setCategory,
  filteredCourses,
  favorites,
  toggleFavorite,
}) {
  const navigate = useNavigate();

  function clearFilters() {
    setSearch("");
    setCategory("All");
  }

  return (
    <section className="courses-section" id="courses">
      <div className="section-heading">
        <span>OUR COURSES</span>
        <h2>Explore Popular Courses</h2>
        <p>Choose your path and start learning today.</p>
      </div>

      <div className="search-container">
        <input
          type="text"
          placeholder="Search courses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="category-filters">
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? "active" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <button
        className="clear-filters"
        onClick={clearFilters}
        disabled={search === "" && category === "All"}
      >
        Clear Filters
      </button>

      <div className="courses-container">
        {filteredCourses.length > 0 ? (
          filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              title={course.title}
              description={course.description}
              category={course.category}
              price={course.price}
              instructor={course.instructor}
              image={course.image}
              isFavorite={favorites.includes(course.id)}
              onToggleFavorite={() => toggleFavorite(course.id)}
              onView={() => navigate(`/courses/${course.id}`)}
            />
          ))
        ) : (
          <p className="no-results">
            No courses found. Try changing your filters.
          </p>
        )}
      </div>
    </section>
  );
}

export default CoursesSection;
