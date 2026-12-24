import { useState } from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import CoursesSection from "../components/CoursesSection";
import OffersSection from "../components/OffersSection";
import "../App.css";

function Home({
  courses,
  favorites,
  toggleFavorite,
  theme,
  toggleTheme,
  isLoggedIn,
  user,
  handleLogout,
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = [
    "All",
    "Frontend",
    "Backend",
    "Programming",
    "Database",
    "DevOps",
  ];

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory = category === "All" || course.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app">
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        isLoggedIn={isLoggedIn}
        user={user}
        handleLogout={handleLogout}
      />

      <Hero />

      <CoursesSection
        search={search}
        setSearch={setSearch}
        categories={categories}
        category={category}
        setCategory={setCategory}
        filteredCourses={filteredCourses}
        favorites={favorites}
        toggleFavorite={toggleFavorite}
      />

      <OffersSection />
    </div>
  );
}

export default Home;
