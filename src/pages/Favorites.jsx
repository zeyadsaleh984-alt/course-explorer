import { Link, useNavigate } from "react-router";
import Navbar from "../components/Navbar";
import CourseCard from "../components/coursecard";
import "../App.css";

function Favorites({
  courses,
  favorites,
  toggleFavorite,
  theme,
  toggleTheme,
  isLoggedIn,
  user,
  handleLogout,
}) {
  const navigate = useNavigate();

  const favoriteCourses = courses.filter((course) =>
    favorites.includes(course.id),
  );

  return (
    <div className="app">
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        isLoggedIn={isLoggedIn}
        user={user}
        handleLogout={handleLogout}
      />

      <section className="courses-section">
        <div className="section-heading">
          <span>YOUR COLLECTION</span>
          <h2>My Favorite Courses</h2>
          <p>All the courses you saved in one place.</p>
        </div>

        <div className="courses-container">
          {favoriteCourses.length > 0 ? (
            favoriteCourses.map((course) => (
              <CourseCard
                key={course.id}
                title={course.title}
                description={course.description}
                category={course.category}
                price={course.price}
                instructor={course.instructor}
                image={course.image}
                isFavorite={true}
                onToggleFavorite={() => toggleFavorite(course.id)}
                onView={() => navigate(`/courses/${course.id}`)}
              />
            ))
          ) : (
            <div className="no-results">
              <h3>No favorite courses yet!</h3>
              <p>Explore our courses and save your favorites.</p>
              <Link to="/">Explore Courses</Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Favorites;
