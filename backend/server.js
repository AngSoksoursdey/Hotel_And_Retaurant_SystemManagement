const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

if (!process.env.JWT_SECRET) {
  console.error("Set JWT_SECRET in the .env file.");
  process.exit(1);
}

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use("/api/auth", require("./route/authRoutes"));
app.use("/api/users", require("./route/users"));
app.use("/api", require("./route/rooms"));
app.use("/api/payments", require("./route/payments"));
app.use("/api/restaurant", require("./route/restaurant"));
app.use("/api/notifications", require("./route/notifications"));

app.use((req, res) => res.status(404).json({ message: "Not found" }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

const port = process.env.PORT || 3000;

connectDB()
  .then(() => app.listen(port, () => console.log(`API running on http://localhost:${port}`)))
  .catch(err => {
    console.error(err.message);
    process.exit(1);
  });