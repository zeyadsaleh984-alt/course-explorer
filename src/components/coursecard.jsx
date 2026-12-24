function CourseCard(props) {
  return (
    <div className="course-card">
      <div className="course-image-container">
        <img src={props.image} alt={props.title} className="course-image" />

        <button
          type="button"
          className={`favorite-button ${props.isFavorite ? "active" : ""}`}
          onClick={props.onToggleFavorite}
        >
          {props.isFavorite ? "❤️" : "🤍"}
        </button>

        <span className="course-category">{props.category}</span>
      </div>

      <div className="course-content">
        <h2>{props.title}</h2>

        <p className="course-description">{props.description}</p>

        <div className="course-instructor">Instructor: {props.instructor}</div>

        <div className="course-footer">
          <span className="course-price">${props.price}</span>

          <button
            type="button"
            className="course-button"
            onClick={props.onView}
          >
            View course
          </button>
        </div>
      </div>
    </div>
  );
}

export default CourseCard;
