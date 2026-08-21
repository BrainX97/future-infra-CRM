const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// const authRoutes = require('./routes/auth');
// const usersRoutes = require('./routes/users');
// app.use('/api/auth', authRoutes); app.use('/api/users', usersRoutes);

// Routes
const constructionRoutes = require("./routes/constructionRoutes");
const uploadConstructionRoutes = require("./routes/uploadConstructionRoutes");
const constructionReportRoutes = require("./routes/constructionReportRoutes");

// Construction Report APIs
app.use("/api/construction", constructionReportRoutes);

// Construction Entry APIs
app.use("/api/construction", constructionRoutes);

// Upload CSV API
app.use("/api", uploadConstructionRoutes);

// Test Route
app.get("/", (req, res) => {
  res.send("Backend is running...");
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});