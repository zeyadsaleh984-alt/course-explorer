const express = require("express");
const cors = require("cors");
const pool = require("./db");
const authRoutes = require("./auth");
const verifyToken = require("./middleware");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

// GET all courses + Search + Filter + Sort + Pagination
app.get("/api/courses", async (req, res) => {
  try {
    const {
      search,
      category,
      sortBy = "id",
      order = "asc",
      page = 1,
      limit = 6,
    } = req.query;

    const allowedSortFields = ["id", "title", "price", "rating", "students"];
    const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : "id";
    const safeOrder = order.toLowerCase() === "desc" ? "DESC" : "ASC";

    const currentPage = Math.max(parseInt(page, 10) || 1, 1);
    const pageLimit = Math.min(Math.max(parseInt(limit, 10) || 6, 1), 50);
    const offset = (currentPage - 1) * pageLimit;

    const conditions = [];
    const values = [];

    if (search) {
      values.push(`%${search}%`);
      conditions.push(
        `(title ILIKE $${values.length} OR category ILIKE $${values.length})`,
      );
    }

    if (category) {
      values.push(category);
      conditions.push(`category = $${values.length}`);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM courses ${whereClause}`,
      values,
    );

    const totalCourses = Number(countResult.rows[0].count);
    const totalPages = Math.ceil(totalCourses / pageLimit);

    const dataValues = [...values, pageLimit, offset];

    const result = await pool.query(
      `SELECT * FROM courses
       ${whereClause}
       ORDER BY ${safeSortBy} ${safeOrder}
       LIMIT $${values.length + 1}
       OFFSET $${values.length + 2}`,
      dataValues,
    );

    res.json({
      totalCourses,
      totalPages,
      currentPage,
      courses: result.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/auth/me", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, avatar_url FROM users WHERE id = $1",
      [req.user.userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// GET one course
app.get("/api/courses/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM courses WHERE id = $1", [
      req.params.id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// POST new course
app.post("/api/courses", async (req, res) => {
  try {
    const { title, category, price, description = "" } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      price === undefined ||
      price === null ||
      price === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        message: "Valid title, category, and non-negative price are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO courses (title, category, price, description, rating, students)
       VALUES ($1, $2, $3, $4, 0, 0)
       RETURNING *`,
      [title.trim(), category.trim(), Number(price), description],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT update course
app.put("/api/courses/:id", async (req, res) => {
  try {
    const { title, category, price, description } = req.body;
    const updates = [];
    const values = [];

    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: "No update data provided" });
    }

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({ message: "Invalid title" });
      }
      values.push(title.trim());
      updates.push(`title = $${values.length}`);
    }

    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({ message: "Invalid category" });
      }
      values.push(category.trim());
      updates.push(`category = $${values.length}`);
    }

    if (price !== undefined) {
      if (
        price === null ||
        price === "" ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 0
      ) {
        return res.status(400).json({ message: "Invalid price" });
      }
      values.push(Number(price));
      updates.push(`price = $${values.length}`);
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({ message: "Invalid description" });
      }
      values.push(description);
      updates.push(`description = $${values.length}`);
    }

    if (updates.length === 0) {
      return res
        .status(400)
        .json({ message: "No valid update fields provided" });
    }

    values.push(req.params.id);

    const result = await pool.query(
      `UPDATE courses SET ${updates.join(", ")}
       WHERE id = $${values.length}
       RETURNING *`,
      values,
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE course
app.delete("/api/courses/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM courses WHERE id = $1 RETURNING *",
      [req.params.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json({
      message: "Course deleted successfully",
      course: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});
// GET user favorites
app.get("/api/favorites", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT courses.*
       FROM favorites
       JOIN courses ON favorites.course_id = courses.id
       WHERE favorites.user_id = $1
       ORDER BY favorites.created_at DESC`,
      [req.user.userId],
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// ADD favorite
app.post("/api/favorites/:courseId", verifyToken, async (req, res) => {
  try {
    const { courseId } = req.params;

    const result = await pool.query(
      `INSERT INTO favorites (user_id, course_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, course_id) DO NOTHING
       RETURNING *`,
      [req.user.userId, courseId],
    );

    res.status(201).json({
      message: result.rows.length
        ? "Course added to favorites"
        : "Course already in favorites",
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(404).json({ message: "Course not found" });
    }

    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// REMOVE favorite
app.delete("/api/favorites/:courseId", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM favorites
       WHERE user_id = $1 AND course_id = $2
       RETURNING *`,
      [req.user.userId, req.params.courseId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Favorite not found",
      });
    }

    res.json({ message: "Favorite removed successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Home route
app.get("/", (req, res) => {
  res.json({ message: "CourseHub API is running with PostgreSQL" });
});

// 404 route
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Start server
app.listen(PORT, async () => {
  try {
    await pool.query("SELECT 1");
    console.log("PostgreSQL connected successfully");
    console.log(`Server running on http://localhost:${PORT}`);
  } catch (error) {
    console.error("Database connection failed:", error.message);
  }
});
