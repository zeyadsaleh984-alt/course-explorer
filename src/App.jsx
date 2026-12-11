import CourseCard from "./components/coursecard";
import "./App.css";

const courses = [
  {
    id: 1,
    title: "React JS",
    description: "Learn React from zero",
    category: "Frontend",
    price: 25,
    instructor: "Osama Elzero",
    image: "images/react-course.png",
  },
  {
    id: 2,
    title: "Python",
    description: "Learn Python programming",
    category: "Programming",
    price: 20,
    instructor: "Ahmed",
    image: "images/python-course.png",
  },
  {
    id: 3,
    title: "JavaScript",
    description: "Learn JavaScript",
    category: "Frontend",
    price: 15,
    instructor: "Dr.Osama",
    image: "images/javascript-course.png",
  },
  {
    id: 4,
    title: "Git & GitHub",
    description: "Learn Git and GitHub",
    category: "DevOps",
    price: 30,
    instructor: "Eng.Ziad",
    image: "images/git&github-course.png",
  },
  {
    id: 5,
    title: "c++",
    description: "Learn c++ programming",
    category: "Programming",
    price: 40,
    instructor: "Eng.Mohamed",
    image: "images/c++-course.png",
  },

  {
    id: 6,
    title: "SQL",
    description: "Learn SQL programming",
    category: "Database",
    price: 35,
    instructor: "Dr.Mohamed",
    image: "images/SQL-course.png",
  },
  {
    id: 7,
    title: "Nods.js",
    description: "Learn Node.js programming",
    category: "Backend",
    price: 40,
    instructor: "Eng.Mohamed",
    image: "images/nodsjs-course.png",
  },
  {
    id: 8,
    title: "Html & CSS",
    description: "Learn Html and CSS programming",
    category: "Frontend",
    price: 30,
    instructor: "Eng.Mohamed",
    image: "images/html-css-course.png",
  },
];

function App() {
  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          Course<span>Hub</span>
        </div>

        <div className="nav-links">
          <a href="#">Home</a>
          <a href="#courses">Courses</a>
          <a href="#offers">Offers</a>
        </div>

        <button className="nav-button">Get Started</button>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">Learn. Build. Grow.</span>

          <h1>
            Unlock Your
            <span> Learning Journey</span>
          </h1>

          <p>
            Discover high-quality courses and develop the skills you need to
            build your future.
          </p>

          <a href="#courses" className="hero-button">
            Explore Courses
          </a>
        </div>

        <div className="hero-decoration">
          <div className="hero-card">
            <span>🚀</span>
            <h3>Start Learning</h3>
            <p>Your future starts here</p>
          </div>
        </div>
      </section>

      <section className="courses-section" id="courses">
        <div className="section-heading">
          <span>OUR COURSES</span>
          <h2>Explore Popular Courses</h2>
          <p>Choose your path and start learning today.</p>
        </div>

        <div className="courses-container">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              title={course.title}
              description={course.description}
              category={course.category}
              price={course.price}
              instructor={course.instructor}
              image={course.image}
            />
          ))}
        </div>
      </section>

      <section className="offer-section" id="offers">
        <div>
          <span>LIMITED OFFER</span>
          <h2>Upgrade Your Skills Today!</h2>
          <p>Get access to amazing courses and special offers.</p>
        </div>

        <button className="offer-button">Discover Offers</button>
      </section>
    </div>
  );
}

export default App;
