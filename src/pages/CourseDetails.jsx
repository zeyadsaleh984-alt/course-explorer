import { useParams, Link } from "react-router";
import "../App.css";

function CourseDetails({ courses, favorites, toggleFavorite }) {
  const { id } = useParams();

  const course = courses.find((item) => item.id === Number(id));
  const isFavorite = favorites.includes(course?.id);

  if (!course) {
    return (
      <div className="course-details">
        <h1>Course Not Found</h1>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  return (
    <section className="course-details">
      <Link to="/" className="back-button">
        ← Back to Courses
      </Link>

      <div className="details-content">
        <img src={course.image} alt={course.title} />

        <div className="details-info">
          <span className="details-category">{course.category}</span>

          <h1>{course.title}</h1>

          <p>{course.description}</p>

          <div className="learning-outcomes">
            <h2>What You'll Learn</h2>

            <ul>
              {course.what_you_will_learn?.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>

          <p>Instructor: {course.instructor}</p>

          <h2>${course.price}</h2>

          <button
            className="details-favorite-button"
            onClick={() => toggleFavorite(course.id)}
          >
            {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          </button>
        </div>
      </div>
    </section>
  );
}

export default CourseDetails;
