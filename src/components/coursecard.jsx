function CourseCard(props) {
  return (
    <div className="course-card">
      <div className="course-image-container">
        <img src={props.image} alt={props.title} className="course-image" />

        <span className="course-category">{props.category}</span>
      </div>

      <div className="course-content">
        <h2>{props.title}</h2>

        <p className="course-description">{props.description}</p>

        <div className="course-instructor">Instructor: {props.instructor}</div>

        <div className="course-footer">
          <span className="course-price">${props.price}</span>

          <button className="course-button">View Course</button>
        </div>
      </div>
    </div>
  );
}

export default CourseCard;
