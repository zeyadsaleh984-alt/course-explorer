const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const pool = require("./db");
const sendEmail = require("./email");
const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const verifyToken = require("./middleware");

require("dotenv").config();

const router = express.Router();

// CLOUDINARY CONFIGURATION
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// IMAGE UPLOAD CONFIGURATION
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, and WEBP images are allowed"));
    }
  },
});

// SIGN UP
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        message:
          "Valid name, email, and password (at least 8 characters) are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email`,
      [name.trim(), normalizedEmail, hashedPassword],
    );

    const user = result.rows[0];

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({
      message: "Account created successfully",
      user,
      token,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Email already exists" });
    }

    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      normalizedEmail,
    ]);

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const user = result.rows[0];

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password_hash,
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// FORGOT PASSWORD
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Valid email is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const result = await pool.query("SELECT id FROM users WHERE email = $1", [
      normalizedEmail,
    ]);

    // Do not reveal whether an email exists.
    if (result.rows.length === 0) {
      return res.json({
        message: "If this email exists, a reset link will be sent.",
      });
    }

    const userId = result.rows[0].id;

    const resetToken = crypto.randomBytes(32).toString("hex");

    const tokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query("DELETE FROM password_resets WHERE user_id = $1", [
      userId,
    ]);

    await pool.query(
      `INSERT INTO password_resets (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [userId, tokenHash, expiresAt],
    );

    const defaultFrontendUrl =
      process.env.NODE_ENV === "production"
        ? "https://course-explorer-chi.vercel.app"
        : "http://localhost:5173";
    const frontendUrl = (process.env.FRONTEND_URL || defaultFrontendUrl).replace(
      /\/+$/,
      "",
    );

    const resetLink = `${frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

    let resetUrlHostname = null;
    try {
      resetUrlHostname = new URL(resetLink).hostname;
    } catch {
      // Keep diagnostics from changing the existing email flow for invalid URLs.
    }

    console.info("Password reset URL diagnostic", {
      NODE_ENV: process.env.NODE_ENV ?? null,
      FRONTEND_URL_exists: Boolean(process.env.FRONTEND_URL),
      FRONTEND_URL_matches_production:
        process.env.FRONTEND_URL === "https://course-explorer-chi.vercel.app",
      reset_url_hostname: resetUrlHostname,
    });

    try {
      await sendEmail({
        to: normalizedEmail,
        subject: "CourseHub - Reset Your Password",
        html: `
          <h2>Password Reset</h2>
          <p>We received a request to reset your CourseHub password.</p>
          <p>This link expires in 15 minutes.</p>
          <a href="${resetLink}">Reset My Password</a>
          <p>If you did not request this, you can ignore this email.</p>
        `,
      });
    } catch (emailError) {
      await pool.query("DELETE FROM password_resets WHERE token_hash = $1", [
        tokenHash,
      ]);

      throw emailError;
    }

    res.json({
      message: "If this email exists, a reset link will be sent.",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// RESET PASSWORD
router.post("/reset-password", async (req, res) => {
  const { token, password } = req.body;

  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/i.test(token) ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    return res.status(400).json({
      message:
        "A valid token and password of at least 8 characters are required",
    });
  }

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    const result = await client.query(
      `SELECT user_id FROM password_resets
       WHERE token_hash = $1 AND expires_at > NOW()
       FOR UPDATE`,
      [tokenHash],
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        message: "Invalid or expired reset link",
      });
    }

    const userId = result.rows[0].user_id;
    const hashedPassword = await bcrypt.hash(password, 12);

    await client.query("UPDATE users SET password_hash = $1 WHERE id = $2", [
      hashedPassword,
      userId,
    ]);

    await client.query("DELETE FROM password_resets WHERE user_id = $1", [
      userId,
    ]);

    await client.query("COMMIT");

    res.json({
      message: "Password reset successfully",
    });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    console.error(error);
    res.status(500).json({ message: "Server error" });
  } finally {
    if (client) {
      client.release();
    }
  }
});

// EDIT PROFILE
router.put(
  "/profile",
  verifyToken,
  upload.single("avatar"),
  async (req, res) => {
    try {
      const { name, removeAvatar } = req.body;

      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "A valid name is required",
        });
      }

      const userId = req.user.userId;

      const currentUser = await pool.query(
        "SELECT avatar_url FROM users WHERE id = $1",
        [userId],
      );

      if (currentUser.rows.length === 0) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      let avatarUrl = currentUser.rows[0].avatar_url;

      if (removeAvatar === "true") {
        avatarUrl = null;
      }

      if (req.file) {
        const uploadedImage = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              folder: "coursehub/profile-pictures",
              transformation: [{ width: 500, height: 500, crop: "limit" }],
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            },
          );

          stream.end(req.file.buffer);
        });

        avatarUrl = uploadedImage.secure_url;
      }

      const result = await pool.query(
        `UPDATE users
         SET name = $1, avatar_url = $2
         WHERE id = $3
         RETURNING id, name, email, avatar_url`,
        [name.trim(), avatarUrl, userId],
      );

      res.json({
        message: "Profile updated successfully",
        user: result.rows[0],
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        message: "Failed to update profile",
      });
    }
  },
);

module.exports = router;
