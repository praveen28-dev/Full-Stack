const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "dishes.db");

let db;

async function getDb() {
  if (db) return db;

  const SQL = await initSqlJs();

  // load existing db or create new one
  if (fs.existsSync(DB_PATH)) {
    const buf = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buf);
  } else {
    db = new SQL.Database();
  }

  // create table
  db.run(`
    CREATE TABLE IF NOT EXISTS dishes (
      dishId INTEGER PRIMARY KEY AUTOINCREMENT,
      dishName TEXT NOT NULL,
      imageUrl TEXT,
      isPublished INTEGER DEFAULT 1
    )
  `);

  // seed if empty
  const result = db.exec("SELECT COUNT(*) as c FROM dishes");
  const count = result[0]?.values[0][0] || 0;

  if (count === 0) {
    const dishes = [
      ["Butter Chicken", "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop", 1],
      ["Masala Dosa", "https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop", 1],
      ["Paneer Tikka", "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&h=300&fit=crop", 0],
      ["Biryani", "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop", 1],
      ["Chole Bhature", "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400&h=300&fit=crop", 1],
      ["Vada Pav", "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400&h=300&fit=crop", 0],
      ["Dal Makhani", "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop", 1],
      ["Pav Bhaji", "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=400&h=300&fit=crop", 1],
      ["Samosa", "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop", 1],
      ["Gulab Jamun", "https://picsum.photos/seed/gulab/400/300", 0],
    ];

    const stmt = db.prepare("INSERT INTO dishes (dishName, imageUrl, isPublished) VALUES (?, ?, ?)");
    for (const d of dishes) {
      stmt.run(d);
    }
    stmt.free();
    console.log("seeded " + dishes.length + " dishes");
  }

  save();
  return db;
}

// save db to file
function save() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// helper to run queries and get results as objects
function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);

  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows[0] || null;
}

function runSql(sql, params = []) {
  db.run(sql, params);
  save();
}

module.exports = { getDb, queryAll, queryOne, runSql, save };
