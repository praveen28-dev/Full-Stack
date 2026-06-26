const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { getDb, queryAll, queryOne, runSql } = require("./db");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

app.use(cors());
app.use(express.json());

// get all dishes
app.get("/api/dishes", (req, res) => {
  const dishes = queryAll("SELECT * FROM dishes");
  res.json(dishes);
});

// toggle publish status
app.patch("/api/dishes/:id/toggle", (req, res) => {
  const { id } = req.params;
  const dish = queryOne("SELECT * FROM dishes WHERE dishId = ?", [Number(id)]);

  if (!dish) {
    return res.status(404).json({ error: "dish not found" });
  }

  const newStatus = dish.isPublished ? 0 : 1;
  runSql("UPDATE dishes SET isPublished = ? WHERE dishId = ?", [newStatus, Number(id)]);

  const updated = queryOne("SELECT * FROM dishes WHERE dishId = ?", [Number(id)]);
  io.emit("dish:updated", updated);
  res.json(updated);
});

// socket
io.on("connection", (socket) => {
  console.log("client connected:", socket.id);
  socket.on("disconnect", () => console.log("client left:", socket.id));
});

// poll for external changes
let lastSnapshot = "";

setInterval(() => {
  const current = JSON.stringify(queryAll("SELECT * FROM dishes"));
  if (lastSnapshot && current !== lastSnapshot) {
    io.emit("dishes:refresh", JSON.parse(current));
    console.log("external change detected, pushed update");
  }
  lastSnapshot = current;
}, 2000);

const PORT = 3001;

// init db then start
getDb().then(() => {
  lastSnapshot = JSON.stringify(queryAll("SELECT * FROM dishes"));
  server.listen(PORT, () => {
    console.log(`server running on http://localhost:${PORT}`);
  });
});
