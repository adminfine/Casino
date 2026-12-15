const express = require("express");
const path = require("path");
const SITE_CONFIG = require("./config");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const ADMIN_SECRET = process.env.ADMIN_SECRET || "admin123"; // Change in production

// In-memory store (swap with JSON file or SQLite/MongoDB for persistence)
const users = {};
const games = [
  { id: "crash", name: "Rocket Crash", icon: "🚀", desc: "Cash out before the multiplier crashes.", enabled: true },
  { id: "mines", name: "Mines Grid", icon: "💎", desc: "Uncover gems and avoid hidden mines.", enabled: true },
  { id: "dice", name: "Turbo Dice", icon: "🎲", desc: "Set your win chance and roll instantly.", enabled: true }
];

// Player Login / Auto-Register
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  if (!users[username]) {
    users[username] = { username, password, balance: SITE_CONFIG.DEFAULT_START_BALANCE };
  } else if (users[username].password !== password) {
    return res.status(401).json({ error: "Wrong password" });
  }
  res.json({ user: { username, balance: users[username].balance } });
});

app.get("/api/state", (req, res) => {
  const user = users[req.query.username];
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ user: { username: user.username, balance: user.balance }, games });
});

// Admin Middleware
function verifyAdmin(req, res, next) {
  if (req.headers["x-admin-key"] !== ADMIN_SECRET) {
    return res.status(403).json({ error: "Unauthorized" });
  }
  next();
}

app.get("/api/admin/overview", verifyAdmin, (req, res) => {
  res.json({ users: Object.values(users), games });
});

app.post("/api/admin/balance", verifyAdmin, (req, res) => {
  const { username, amount } = req.body;
  if (users[username]) {
    users[username].balance = Math.max(0, users[username].balance + Number(amount));
  }
  res.json({ users: Object.values(users), games });
});

app.post("/api/admin/toggle-game", verifyAdmin, (req, res) => {
  const game = games.find(g => g.id === req.body.gameId);
  if (game) game.enabled = !game.enabled;
  res.json({ users: Object.values(users), games });
});

app.listen(3000, () => console.log(`${SITE_CONFIG.CASINO_NAME} running on http://localhost:3000`));
