require('dotenv').config();
const express = require('express');
const cors = require('cors');
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Middleware
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(express.json());

// Database setup
const DB_PATH = path.join(__dirname, 'worldcup.db');

async function initDatabase() {
  const SQL = await initSqlJs();
  
  // Load existing database or create new one
  let db;
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }
  
  // Initialize database tables
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      email TEXT UNIQUE,
      password TEXT,
      wallet REAL DEFAULT 10000,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS leagues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      creator_id INTEGER,
      max_players INTEGER DEFAULT 20,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (creator_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS league_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      league_id INTEGER,
      user_id INTEGER,
      joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (league_id) REFERENCES leagues(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS rosters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      league_id INTEGER,
      player_id INTEGER,
      position TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (league_id) REFERENCES leagues(id),
      FOREIGN KEY (player_id) REFERENCES players(id)
    );

    CREATE TABLE IF NOT EXISTS groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      team1 TEXT,
      team2 TEXT,
      team3 TEXT,
      team4 TEXT
    );

    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_number INTEGER,
      group_name TEXT,
      home_team TEXT,
      away_team TEXT,
      date TEXT,
      time TEXT,
      venue TEXT,
      city TEXT,
      home_score INTEGER DEFAULT 0,
      away_score INTEGER DEFAULT 0,
      status TEXT DEFAULT 'scheduled'
    );

    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      team TEXT,
      position TEXT,
      rating INTEGER,
      age INTEGER,
      goals INTEGER DEFAULT 0,
      assists INTEGER DEFAULT 0,
      value INTEGER DEFAULT 1000000
    );

    CREATE TABLE IF NOT EXISTS venues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      city TEXT,
      capacity INTEGER
    );

    // NEW: Betting System Tables
    CREATE TABLE IF NOT EXISTS bets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      match_id INTEGER,
      bet_type TEXT,
      selection TEXT,
      odds REAL,
      amount REAL,
      potential_payout REAL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      settled_at DATETIME,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (match_id) REFERENCES matches(id)
    );

    CREATE TABLE IF NOT EXISTS parlays (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      amount REAL,
      total_odds REAL,
      potential_payout REAL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS parlay_legs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parlay_id INTEGER,
      match_id INTEGER,
      bet_type TEXT,
      selection TEXT,
      odds REAL,
      result TEXT DEFAULT 'pending',
      FOREIGN KEY (parlay_id) REFERENCES parlays(id),
      FOREIGN KEY (match_id) REFERENCES matches(id)
    );

    CREATE TABLE IF NOT EXISTS fantasy_points (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id INTEGER,
      match_id INTEGER,
      league_id INTEGER,
      points INTEGER DEFAULT 0,
      breakdown TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (player_id) REFERENCES players(id),
      FOREIGN KEY (match_id) REFERENCES matches(id),
      FOREIGN KEY (league_id) REFERENCES leagues(id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT,
      amount REAL,
      balance_after REAL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // Save database
  saveDatabase(db);
  
  return db;
}

function saveDatabase(db) {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

// Helper function to run queries
function dbRun(db, sql, params = []) {
  db.run(sql, params);
  saveDatabase(db);
}

function dbAll(db, sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

function dbGet(db, sql, params = []) {
  const results = dbAll(db, sql, params);
  return results.length > 0 ? results[0] : null;
}

// Seed data functions
function seedGroups(db) {
  const groupsData = [
    { name: 'A', team1: 'Mexico', team2: 'South Africa', team3: 'South Korea', team4: 'Denmark' },
    { name: 'B', team1: 'Canada', team2: 'Italy', team3: 'Qatar', team4: 'Switzerland' },
    { name: 'C', team1: 'Brazil', team2: 'Morocco', team3: 'Haiti', team4: 'Scotland' },
    { name: 'D', team1: 'United States', team2: 'Paraguay', team3: 'Australia', team4: 'Turkey' },
    { name: 'E', team1: 'Germany', team2: 'Curaçao', team3: 'Ivory Coast', team4: 'Ecuador' },
    { name: 'F', team1: 'Netherlands', team2: 'Japan', team3: 'Ukraine', team4: 'Tunisia' },
    { name: 'G', team1: 'Belgium', team2: 'Egypt', team3: 'Iran', team4: 'New Zealand' },
    { name: 'H', team1: 'Spain', team2: 'Cape Verde', team3: 'Saudi Arabia', team4: 'Uruguay' },
    { name: 'I', team1: 'France', team2: 'Senegal', team3: 'Iraq', team4: 'Norway' },
    { name: 'J', team1: 'Argentina', team2: 'Algeria', team3: 'Austria', team4: 'Jordan' },
    { name: 'K', team1: 'Portugal', team2: 'Jamaica', team3: 'Uzbekistan', team4: 'Colombia' },
    { name: 'L', team1: 'England', team2: 'Croatia', team3: 'Ghana', team4: 'Panama' }
  ];

  groupsData.forEach(g => {
    db.run('INSERT OR IGNORE INTO groups (name, team1, team2, team3, team4) VALUES (?, ?, ?, ?, ?)', [g.name, g.team1, g.team2, g.team3, g.team4]);
  });
}

function seedVenues(db) {
  const venuesData = [
    { name: 'Estadio Azteca', city: 'Mexico City', capacity: 83000 },
    { name: 'Estadio Akron', city: 'Guadalajara', capacity: 48000 },
    { name: 'Estadio BBVA', city: 'Monterrey', capacity: 53500 },
    { name: 'AT&T Stadium', city: 'Arlington', capacity: 94000 },
    { name: 'MetLife Stadium', city: 'East Rutherford', capacity: 82500 },
    { name: 'SoFi Stadium', city: 'Inglewood', capacity: 70000 },
    { name: 'Levi\'s Stadium', city: 'Santa Clara', capacity: 71000 },
    { name: 'NRG Stadium', city: 'Houston', capacity: 72000 },
    { name: 'Mercedes-Benz Stadium', city: 'Atlanta', capacity: 75000 },
    { name: 'Lumen Field', city: 'Seattle', capacity: 69000 },
    { name: 'Lincoln Financial Field', city: 'Philadelphia', capacity: 69000 },
    { name: 'Gillette Stadium', city: 'Foxborough', capacity: 65000 },
    { name: 'Hard Rock Stadium', city: 'Miami Gardens', capacity: 65000 },
    { name: 'BC Place', city: 'Vancouver', capacity: 54000 },
    { name: 'BMO Field', city: 'Toronto', capacity: 45000 },
    { name: 'GEHA Field at Arrowhead Stadium', city: 'Kansas City', capacity: 73000 }
  ];

  venuesData.forEach(v => {
    db.run('INSERT OR IGNORE INTO venues (name, city, capacity) VALUES (?, ?, ?)', [v.name, v.city, v.capacity]);
  });
}

function seedMatches(db) {
  const matchesData = [
    { match: 1, group: 'A', home: 'Mexico', away: 'South Africa', date: '2026-06-11', time: '13:00', venue: 'Estadio Azteca', city: 'Mexico City' },
    { match: 2, group: 'A', home: 'South Korea', away: 'Denmark', date: '2026-06-11', time: '20:00', venue: 'Estadio Akron', city: 'Guadalajara' },
    { match: 25, group: 'A', home: 'Denmark', away: 'South Africa', date: '2026-06-18', time: '12:00', venue: 'Mercedes-Benz Stadium', city: 'Atlanta' },
    { match: 28, group: 'A', home: 'Mexico', away: 'South Korea', date: '2026-06-18', time: '19:00', venue: 'Estadio Akron', city: 'Guadalajara' },
    { match: 53, group: 'A', home: 'Denmark', away: 'Mexico', date: '2026-06-24', time: '19:00', venue: 'Estadio Azteca', city: 'Mexico City' },
    { match: 54, group: 'A', home: 'South Africa', away: 'South Korea', date: '2026-06-24', time: '19:00', venue: 'Estadio BBVA', city: 'Monterrey' },
    { match: 3, group: 'B', home: 'Canada', away: 'Italy', date: '2026-06-12', time: '15:00', venue: 'BMO Field', city: 'Toronto' },
    { match: 8, group: 'B', home: 'Qatar', away: 'Switzerland', date: '2026-06-13', time: '12:00', venue: 'Levi\'s Stadium', city: 'Santa Clara' },
    { match: 26, group: 'B', home: 'Switzerland', away: 'Italy', date: '2026-06-18', time: '12:00', venue: 'SoFi Stadium', city: 'Inglewood' },
    { match: 27, group: 'B', home: 'Canada', away: 'Qatar', date: '2026-06-18', time: '15:00', venue: 'BC Place', city: 'Vancouver' },
    { match: 51, group: 'B', home: 'Switzerland', away: 'Canada', date: '2026-06-24', time: '12:00', venue: 'BC Place', city: 'Vancouver' },
    { match: 52, group: 'B', home: 'Italy', away: 'Qatar', date: '2026-06-24', time: '12:00', venue: 'Lumen Field', city: 'Seattle' },
    { match: 7, group: 'C', home: 'Brazil', away: 'Morocco', date: '2026-06-13', time: '18:00', venue: 'MetLife Stadium', city: 'East Rutherford' },
    { match: 5, group: 'C', home: 'Haiti', away: 'Scotland', date: '2026-06-13', time: '21:00', venue: 'Gillette Stadium', city: 'Foxborough' },
    { match: 30, group: 'C', home: 'Scotland', away: 'Morocco', date: '2026-06-19', time: '18:00', venue: 'Gillette Stadium', city: 'Foxborough' },
    { match: 29, group: 'C', home: 'Brazil', away: 'Haiti', date: '2026-06-19', time: '21:00', venue: 'Lincoln Financial Field', city: 'Philadelphia' },
    { match: 49, group: 'C', home: 'Scotland', away: 'Brazil', date: '2026-06-24', time: '18:00', venue: 'Hard Rock Stadium', city: 'Miami Gardens' },
    { match: 50, group: 'C', home: 'Morocco', away: 'Haiti', date: '2026-06-24', time: '18:00', venue: 'Mercedes-Benz Stadium', city: 'Atlanta' },
    { match: 4, group: 'D', home: 'United States', away: 'Paraguay', date: '2026-06-12', time: '18:00', venue: 'SoFi Stadium', city: 'Inglewood' },
    { match: 6, group: 'D', home: 'Australia', away: 'Turkey', date: '2026-06-13', time: '21:00', venue: 'BC Place', city: 'Vancouver' },
    { match: 32, group: 'D', home: 'United States', away: 'Australia', date: '2026-06-19', time: '12:00', venue: 'Lumen Field', city: 'Seattle' },
    { match: 31, group: 'D', home: 'Turkey', away: 'Paraguay', date: '2026-06-19', time: '21:00', venue: 'Levi\'s Stadium', city: 'Santa Clara' },
    { match: 59, group: 'D', home: 'Turkey', away: 'United States', date: '2026-06-25', time: '19:00', venue: 'SoFi Stadium', city: 'Inglewood' },
    { match: 60, group: 'D', home: 'Paraguay', away: 'Australia', date: '2026-06-25', time: '19:00', venue: 'Levi\'s Stadium', city: 'Santa Clara' },
    { match: 10, group: 'E', home: 'Germany', away: 'Curaçao', date: '2026-06-14', time: '12:00', venue: 'NRG Stadium', city: 'Houston' },
    { match: 9, group: 'E', home: 'Ivory Coast', away: 'Ecuador', date: '2026-06-14', time: '19:00', venue: 'Lincoln Financial Field', city: 'Philadelphia' },
    { match: 33, group: 'E', home: 'Germany', away: 'Ivory Coast', date: '2026-06-20', time: '16:00', venue: 'BMO Field', city: 'Toronto' },
    { match: 34, group: 'E', home: 'Ecuador', away: 'Curaçao', date: '2026-06-20', time: '19:00', venue: 'GEHA Field at Arrowhead Stadium', city: 'Kansas City' },
    { match: 55, group: 'E', home: 'Curaçao', away: 'Ivory Coast', date: '2026-06-25', time: '16:00', venue: 'Lincoln Financial Field', city: 'Philadelphia' },
    { match: 56, group: 'E', home: 'Ecuador', away: 'Germany', date: '2026-06-25', time: '16:00', venue: 'MetLife Stadium', city: 'East Rutherford' },
    { match: 11, group: 'F', home: 'Netherlands', away: 'Japan', date: '2026-06-14', time: '15:00', venue: 'AT&T Stadium', city: 'Arlington' },
    { match: 12, group: 'F', home: 'Ukraine', away: 'Tunisia', date: '2026-06-14', time: '20:00', venue: 'Estadio BBVA', city: 'Monterrey' },
    { match: 35, group: 'F', home: 'Netherlands', away: 'Ukraine', date: '2026-06-20', time: '12:00', venue: 'NRG Stadium', city: 'Houston' },
    { match: 36, group: 'F', home: 'Tunisia', away: 'Japan', date: '2026-06-20', time: '22:00', venue: 'Estadio BBVA', city: 'Monterrey' },
    { match: 57, group: 'F', home: 'Japan', away: 'Ukraine', date: '2026-06-25', time: '18:00', venue: 'AT&T Stadium', city: 'Arlington' },
    { match: 58, group: 'F', home: 'Tunisia', away: 'Netherlands', date: '2026-06-25', time: '18:00', venue: 'GEHA Field at Arrowhead Stadium', city: 'Kansas City' },
    { match: 16, group: 'G', home: 'Belgium', away: 'Egypt', date: '2026-06-15', time: '12:00', venue: 'Lumen Field', city: 'Seattle' },
    { match: 15, group: 'G', home: 'Iran', away: 'New Zealand', date: '2026-06-15', time: '18:00', venue: 'SoFi Stadium', city: 'Inglewood' },
    { match: 39, group: 'G', home: 'Belgium', away: 'Iran', date: '2026-06-21', time: '12:00', venue: 'SoFi Stadium', city: 'Inglewood' },
    { match: 40, group: 'G', home: 'New Zealand', away: 'Egypt', date: '2026-06-21', time: '18:00', venue: 'BC Place', city: 'Vancouver' },
    { match: 63, group: 'G', home: 'Egypt', away: 'Iran', date: '2026-06-26', time: '20:00', venue: 'Lumen Field', city: 'Seattle' },
    { match: 64, group: 'G', home: 'New Zealand', away: 'Belgium', date: '2026-06-26', time: '20:00', venue: 'BC Place', city: 'Vancouver' },
    { match: 14, group: 'H', home: 'Spain', away: 'Cape Verde', date: '2026-06-15', time: '12:00', venue: 'Mercedes-Benz Stadium', city: 'Atlanta' },
    { match: 13, group: 'H', home: 'Saudi Arabia', away: 'Uruguay', date: '2026-06-15', time: '18:00', venue: 'Hard Rock Stadium', city: 'Miami Gardens' },
    { match: 38, group: 'H', home: 'Spain', away: 'Saudi Arabia', date: '2026-06-21', time: '12:00', venue: 'Mercedes-Benz Stadium', city: 'Atlanta' },
    { match: 37, group: 'H', home: 'Uruguay', away: 'Cape Verde', date: '2026-06-21', time: '18:00', venue: 'Hard Rock Stadium', city: 'Miami Gardens' },
    { match: 65, group: 'H', home: 'Cape Verde', away: 'Saudi Arabia', date: '2026-06-26', time: '19:00', venue: 'NRG Stadium', city: 'Houston' },
    { match: 66, group: 'H', home: 'Uruguay', away: 'Spain', date: '2026-06-26', time: '18:00', venue: 'Estadio Akron', city: 'Guadalajara' },
    { match: 17, group: 'I', home: 'France', away: 'Senegal', date: '2026-06-16', time: '15:00', venue: 'MetLife Stadium', city: 'East Rutherford' },
    { match: 18, group: 'I', home: 'Iraq', away: 'Norway', date: '2026-06-16', time: '18:00', venue: 'Gillette Stadium', city: 'Foxborough' },
    { match: 42, group: 'I', home: 'France', away: 'Iraq', date: '2026-06-22', time: '17:00', venue: 'Lincoln Financial Field', city: 'Philadelphia' },
    { match: 41, group: 'I', home: 'Norway', away: 'Senegal', date: '2026-06-22', time: '20:00', venue: 'MetLife Stadium', city: 'East Rutherford' },
    { match: 61, group: 'I', home: 'Norway', away: 'France', date: '2026-06-26', time: '15:00', venue: 'Gillette Stadium', city: 'Foxborough' },
    { match: 62, group: 'I', home: 'Senegal', away: 'Iraq', date: '2026-06-26', time: '15:00', venue: 'BMO Field', city: 'Toronto' },
    { match: 19, group: 'J', home: 'Argentina', away: 'Algeria', date: '2026-06-16', time: '20:00', venue: 'GEHA Field at Arrowhead Stadium', city: 'Kansas City' },
    { match: 20, group: 'J', home: 'Austria', away: 'Jordan', date: '2026-06-16', time: '21:00', venue: 'Levi\'s Stadium', city: 'Santa Clara' },
    { match: 43, group: 'J', home: 'Argentina', away: 'Austria', date: '2026-06-22', time: '12:00', venue: 'AT&T Stadium', city: 'Arlington' },
    { match: 44, group: 'J', home: 'Jordan', away: 'Algeria', date: '2026-06-22', time: '20:00', venue: 'Levi\'s Stadium', city: 'Santa Clara' },
    { match: 69, group: 'J', home: 'Algeria', away: 'Austria', date: '2026-06-27', time: '21:00', venue: 'GEHA Field at Arrowhead Stadium', city: 'Kansas City' },
    { match: 70, group: 'J', home: 'Jordan', away: 'Argentina', date: '2026-06-27', time: '21:00', venue: 'AT&T Stadium', city: 'Arlington' },
    { match: 23, group: 'K', home: 'Portugal', away: 'Jamaica', date: '2026-06-17', time: '12:00', venue: 'NRG Stadium', city: 'Houston' },
    { match: 24, group: 'K', home: 'Uzbekistan', away: 'Colombia', date: '2026-06-17', time: '20:00', venue: 'Estadio Azteca', city: 'Mexico City' },
    { match: 47, group: 'K', home: 'Portugal', away: 'Uzbekistan', date: '2026-06-23', time: '12:00', venue: 'NRG Stadium', city: 'Houston' },
    { match: 48, group: 'K', home: 'Colombia', away: 'Jamaica', date: '2026-06-23', time: '20:00', venue: 'Estadio Akron', city: 'Guadalajara' },
    { match: 71, group: 'K', home: 'Colombia', away: 'Portugal', date: '2026-06-27', time: '19:30', venue: 'Hard Rock Stadium', city: 'Miami Gardens' },
    { match: 72, group: 'K', home: 'Jamaica', away: 'Uzbekistan', date: '2026-06-27', time: '19:30', venue: 'Mercedes-Benz Stadium', city: 'Atlanta' },
    { match: 22, group: 'L', home: 'England', away: 'Croatia', date: '2026-06-17', time: '15:00', venue: 'AT&T Stadium', city: 'Arlington' },
    { match: 21, group: 'L', home: 'Ghana', away: 'Panama', date: '2026-06-17', time: '19:00', venue: 'BMO Field', city: 'Toronto' },
    { match: 45, group: 'L', home: 'England', away: 'Ghana', date: '2026-06-23', time: '16:00', venue: 'Gillette Stadium', city: 'Foxborough' },
    { match: 46, group: 'L', home: 'Panama', away: 'Croatia', date: '2026-06-23', time: '19:00', venue: 'BMO Field', city: 'Toronto' },
    { match: 67, group: 'L', home: 'Panama', away: 'England', date: '2026-06-27', time: '17:00', venue: 'MetLife Stadium', city: 'East Rutherford' },
    { match: 68, group: 'L', home: 'Croatia', away: 'Ghana', date: '2026-06-27', time: '17:00', venue: 'Lincoln Financial Field', city: 'Philadelphia' }
  ];

  matchesData.forEach(m => {
    db.run('INSERT OR IGNORE INTO matches (match_number, group_name, home_team, away_team, date, time, venue, city) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [m.match, m.group, m.home, m.away, m.date, m.time, m.venue, m.city]);
  });
}

function seedPlayers(db) {
  const playersData = [
    { name: 'Lionel Messi', team: 'Argentina', position: 'FWD', rating: 93, age: 39 },
    { name: 'Julián Álvarez', team: 'Argentina', position: 'FWD', rating: 87, age: 25 },
    { name: 'Gonzalo Montiel', team: 'Argentina', position: 'DEF', rating: 84, age: 28 },
    { name: 'Emiliano Martínez', team: 'Argentina', position: 'GK', rating: 89, age: 32 },
    { name: 'Rodrigo De Paul', team: 'Argentina', position: 'MID', rating: 86, age: 30 },
    { name: 'Vinícius Júnior', team: 'Brazil', position: 'FWD', rating: 91, age: 25 },
    { name: 'Rodrygo', team: 'Brazil', position: 'FWD', rating: 88, age: 24 },
    { name: 'Gabriel Martinelli', team: 'Brazil', position: 'FWD', rating: 86, age: 24 },
    { name: 'Alisson', team: 'Brazil', position: 'GK', rating: 89, age: 32 },
    { name: 'Casemiro', team: 'Brazil', position: 'MID', rating: 87, age: 32 },
    { name: 'Kylian Mbappé', team: 'France', position: 'FWD', rating: 94, age: 27 },
    { name: 'Antoine Griezmann', team: 'France', position: 'FWD', rating: 88, age: 34 },
    { name: 'Aurélien Tchouaméni', team: 'France', position: 'MID', rating: 87, age: 24 },
    { name: 'Thibaut Courtois', team: 'France', position: 'GK', rating: 90, age: 32 },
    { name: 'William Saliba', team: 'France', position: 'DEF', rating: 87, age: 24 },
    { name: 'Rodri', team: 'Spain', position: 'MID', rating: 89, age: 28 },
    { name: 'Lamine Yamal', team: 'Spain', position: 'FWD', rating: 90, age: 18 },
    { name: 'Pedri', team: 'Spain', position: 'MID', rating: 86, age: 22 },
    { name: 'Dani Olmo', team: 'Spain', position: 'MID', rating: 85, age: 26 },
    { name: 'Álvaro Morata', team: 'Spain', position: 'FWD', rating: 85, age: 32 },
    { name: 'Harry Kane', team: 'England', position: 'FWD', rating: 91, age: 31 },
    { name: 'Bukayo Saka', team: 'England', position: 'FWD', rating: 88, age: 23 },
    { name: 'Jude Bellingham', team: 'England', position: 'MID', rating: 89, age: 21 },
    { name: 'John Stones', team: 'England', position: 'DEF', rating: 86, age: 30 },
    { name: 'Jordan Pickford', team: 'England', position: 'GK', rating: 85, age: 30 },
    { name: 'Jamal Musiala', team: 'Germany', position: 'MID', rating: 88, age: 22 },
    { name: 'Florian Wirtz', team: 'Germany', position: 'MID', rating: 87, age: 22 },
    { name: 'Joshua Kimmich', team: 'Germany', position: 'MID', rating: 87, age: 30 },
    { name: 'Manuel Neuer', team: 'Germany', position: 'GK', rating: 88, age: 39 },
    { name: 'Antonio Rüdiger', team: 'Germany', position: 'DEF', rating: 86, age: 31 },
    { name: 'Cristiano Ronaldo', team: 'Portugal', position: 'FWD', rating: 90, age: 41 },
    { name: 'Bruno Fernandes', team: 'Portugal', position: 'MID', rating: 89, age: 30 },
    { name: 'João Félix', team: 'Portugal', position: 'FWD', rating: 85, age: 25 },
    { name: 'Rúben Neves', team: 'Portugal', position: 'MID', rating: 83, age: 27 },
    { name: 'Diogo Costa', team: 'Portugal', position: 'GK', rating: 86, age: 25 },
    { name: 'Virgil van Dijk', team: 'Netherlands', position: 'DEF', rating: 89, age: 33 },
    { name: 'Xavi Simons', team: 'Netherlands', position: 'MID', rating: 86, age: 21 },
    { name: 'Cody Gakpo', team: 'Netherlands', position: 'FWD', rating: 86, age: 26 },
    { name: 'André Onana', team: 'Netherlands', position: 'GK', rating: 84, age: 28 },
    { name: 'Kevin De Bruyne', team: 'Belgium', position: 'MID', rating: 91, age: 33 },
    { name: 'Erling Haaland', team: 'Belgium', position: 'FWD', rating: 91, age: 25 },
    { name: 'Jeremy Doku', team: 'Belgium', position: 'FWD', rating: 84, age: 22 },
    { name: 'Romelu Lukaku', team: 'Belgium', position: 'FWD', rating: 87, age: 31 },
    { name: 'Luka Modrić', team: 'Croatia', position: 'MID', rating: 88, age: 39 },
    { name: 'Josko Gvardiol', team: 'Croatia', position: 'DEF', rating: 87, age: 23 },
    { name: 'Mateo Kovačić', team: 'Croatia', position: 'MID', rating: 85, age: 30 },
    { name: 'Hirving Lozano', team: 'Mexico', position: 'FWD', rating: 85, age: 29 },
    { name: 'Edson Álvarez', team: 'Mexico', position: 'MID', rating: 83, age: 27 },
    { name: 'Guillermo Ochoa', team: 'Mexico', position: 'GK', rating: 82, age: 39 },
    { name: 'Christian Pulisic', team: 'United States', position: 'FWD', rating: 86, age: 26 },
    { name: 'Tyler Adams', team: 'United States', position: 'MID', rating: 82, age: 25 },
    { name: 'Weston McKennie', team: 'United States', position: 'MID', rating: 82, age: 26 },
    { name: 'Alphonso Davies', team: 'Canada', position: 'DEF', rating: 88, age: 24 },
    { name: 'Jonathan David', team: 'Canada', position: 'FWD', rating: 85, age: 25 },
    { name: 'Son Heung-min', team: 'South Korea', position: 'FWD', rating: 89, age: 32 },
    { name: 'Kim Min-jae', team: 'South Korea', position: 'DEF', rating: 87, age: 28 },
    { name: 'Achraf Hakimi', team: 'Morocco', position: 'DEF', rating: 87, age: 26 },
    { name: 'Youssef En-Nesyri', team: 'Morocco', position: 'FWD', rating: 84, age: 27 },
    { name: 'Hakim Ziyech', team: 'Morocco', position: 'MID', rating: 85, age: 31 },
    { name: 'Kalidou Koulibaly', team: 'Senegal', position: 'DEF', rating: 87, age: 33 },
    { name: 'Sadio Mané', team: 'Senegal', position: 'FWD', rating: 88, age: 32 },
    { name: 'Darwin Núñez', team: 'Uruguay', position: 'FWD', rating: 86, age: 25 },
    { name: 'Federico Valverde', team: 'Uruguay', position: 'MID', rating: 87, age: 26 },
    { name: 'Luis Díaz', team: 'Colombia', position: 'FWD', rating: 86, age: 28 },
    { name: 'Mohamed Salah', team: 'Egypt', position: 'FWD', rating: 89, age: 32 },
    { name: 'Victor Osimhen', team: 'Nigeria', position: 'FWD', rating: 88, age: 26 },
    { name: 'Robert Lewandowski', team: 'Poland', position: 'FWD', rating: 89, age: 36 },
    { name: 'Karim Benzema', team: 'France', position: 'FWD', rating: 89, age: 37 },
    { name: 'Marcus Rashford', team: 'England', position: 'FWD', rating: 85, age: 27 },
    { name: 'Phil Foden', team: 'England', position: 'MID', rating: 87, age: 24 }
  ];

  playersData.forEach(p => {
    db.run('INSERT OR IGNORE INTO players (name, team, position, rating, age) VALUES (?, ?, ?, ?, ?)', [p.name, p.team, p.position, p.rating, p.age]);
  });
}

// Initialize database and seed
let db;

async function startServer() {
  db = await initDatabase();
  
  // Seed database on boot
  seedGroups(db);
  seedVenues(db);
  seedMatches(db);
  seedPlayers(db);
  saveDatabase(db);

  console.log('Database initialized and seeded');

  // API Routes

  // Groups
  app.get('/api/groups', (req, res) => {
    const groups = dbAll(db, 'SELECT * FROM groups ORDER BY name');
    res.json(groups);
  });

  // Matches
  app.get('/api/matches', (req, res) => {
    const { group, status } = req.query;
    let query = 'SELECT * FROM matches';
    const params = [];
    const conditions = [];
    
    if (group) {
      conditions.push('group_name = ?');
      params.push(group.toUpperCase());
    }
    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY match_number';
    
    const matches = dbAll(db, query, params);
    res.json(matches);
  });

  // Get single match
  app.get('/api/matches/:id', (req, res) => {
    const match = dbGet(db, 'SELECT * FROM matches WHERE id = ?', [req.params.id]);
    res.json(match);
  });

  // Update match score
  app.put('/api/matches/:id', (req, res) => {
    const { home_score, away_score, status } = req.body;
    dbRun(db, 'UPDATE matches SET home_score = ?, away_score = ?, status = ? WHERE id = ?', [home_score, away_score, status, req.params.id]);
    res.json({ success: true });
  });

  // Players
  app.get('/api/players', (req, res) => {
    const { team, position, search } = req.query;
    let query = 'SELECT * FROM players';
    const params = [];
    const conditions = [];
    
    if (team) {
      conditions.push('team = ?');
      params.push(team);
    }
    if (position) {
      conditions.push('position = ?');
      params.push(position.toUpperCase());
    }
    if (search) {
      conditions.push('(name LIKE ? OR team LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY rating DESC, name';
    
    const players = dbAll(db, query, params);
    res.json(players);
  });

  // Get single player
  app.get('/api/players/:id', (req, res) => {
    const player = dbGet(db, 'SELECT * FROM players WHERE id = ?', [req.params.id]);
    res.json(player);
  });

  // Venues
  app.get('/api/venues', (req, res) => {
    const venues = dbAll(db, 'SELECT * FROM venues');
    res.json(venues);
  });

  // Auth - Register
  app.post('/api/auth/register', (req, res) => {
    const { username, email, password } = req.body;
    
    try {
      db.run('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, password]);
      saveDatabase(db);
      const user = dbGet(db, 'SELECT * FROM users WHERE username = ?', [username]);
      res.json({ success: true, userId: user.id, wallet: 10000 });
    } catch (err) {
      res.status(400).json({ error: 'Username or email already exists' });
    }
  });

  // Auth - Login
  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const user = dbGet(db, 'SELECT * FROM users WHERE username = ? AND password = ?', [username, password]);
    
    if (user) {
      res.json({ success: true, user: { id: user.id, username: user.username, wallet: user.wallet } });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });

  // Get user
  app.get('/api/users/:id', (req, res) => {
    const user = dbGet(db, 'SELECT id, username, email, wallet FROM users WHERE id = ?', [req.params.id]);
    res.json(user);
  });

  // Update wallet
  app.put('/api/users/:id/wallet', (req, res) => {
    const { amount } = req.body;
    dbRun(db, 'UPDATE users SET wallet = wallet + ? WHERE id = ?', [amount, req.params.id]);
    const user = dbGet(db, 'SELECT id, username, email, wallet FROM users WHERE id = ?', [req.params.id]);
    res.json(user);
  });

  // Leagues
  app.get('/api/leagues', (req, res) => {
    const leagues = dbAll(db, `
      SELECT l.*, u.username as creator_name, 
      (SELECT COUNT(*) FROM league_members WHERE league_id = l.id) as member_count
      FROM leagues l 
      LEFT JOIN users u ON l.creator_id = u.id
    `);
    res.json(leagues);
  });

  app.post('/api/leagues', (req, res) => {
    const { name, creator_id, max_players } = req.body;
    db.run('INSERT INTO leagues (name, creator_id, max_players) VALUES (?, ?, ?)', [name, creator_id, max_players || 20]);
    saveDatabase(db);
    const league = dbGet(db, 'SELECT * FROM leagues WHERE name = ? AND creator_id = ?', [name, creator_id]);
    
    db.run('INSERT INTO league_members (league_id, user_id) VALUES (?, ?)', [league.id, creator_id]);
    saveDatabase(db);
    
    res.json({ success: true, leagueId: league.id });
  });

  app.post('/api/leagues/:id/join', (req, res) => {
    const { user_id } = req.body;
    const league = dbGet(db, 'SELECT * FROM leagues WHERE id = ?', [req.params.id]);
    const memberCount = dbGet(db, 'SELECT COUNT(*) as count FROM league_members WHERE league_id = ?', [req.params.id]);
    
    if (memberCount.count >= league.max_players) {
      return res.status(400).json({ error: 'League is full' });
    }
    
    db.run('INSERT INTO league_members (league_id, user_id) VALUES (?, ?)', [req.params.id, user_id]);
    saveDatabase(db);
    res.json({ success: true });
  });

  // Get user leagues
  app.get('/api/users/:id/leagues', (req, res) => {
    const leagues = dbAll(db, `
      SELECT l.* FROM leagues l
      JOIN league_members lm ON l.id = lm.league_id
      WHERE lm.user_id = ?
    `, [req.params.id]);
    res.json(leagues);
  });

  // Get roster for user in league
  app.get('/api/rosters/:userId/:leagueId', (req, res) => {
    const { userId, leagueId } = req.params;
    const roster = dbAll(db, `
      SELECT r.*, p.name, p.team, p.position, p.rating, p.age
      FROM rosters r
      JOIN players p ON r.player_id = p.id
      WHERE r.user_id = ? AND r.league_id = ?
    `, [userId, leagueId]);
    res.json(roster);
  });

  // Add player to roster
  app.post('/api/rosters', (req, res) => {
    const { user_id, league_id, player_id, position } = req.body;
    
    // Check roster limit (15 players)
    const count = dbGet(db, 'SELECT COUNT(*) as count FROM rosters WHERE user_id = ? AND league_id = ?', [user_id, league_id]);
    if (count.count >= 15) {
      return res.status(400).json({ error: 'Roster is full (max 15 players)' });
    }
    
    db.run('INSERT INTO rosters (user_id, league_id, player_id, position) VALUES (?, ?, ?, ?)', [user_id, league_id, player_id, position]);
    saveDatabase(db);
    res.json({ success: true });
  });

  // Remove player from roster
  app.delete('/api/rosters/:id', (req, res) => {
    dbRun(db, 'DELETE FROM rosters WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  });

  // Get league standings
  app.get('/api/leagues/:id/standings', (req, res) => {
    const members = dbAll(db, `
      SELECT u.id, u.username, 
      (SELECT COUNT(*) FROM rosters WHERE user_id = u.id AND league_id = ?) as player_count,
      (SELECT SUM(p.rating) FROM rosters r JOIN players p ON r.player_id = p.id WHERE r.user_id = u.id AND r.league_id = ?) as total_rating
      FROM users u
      JOIN league_members lm ON u.id = lm.user_id
      WHERE lm.league_id = ?
      ORDER BY total_rating DESC
    `, [req.params.id, req.params.id, req.params.id]);
    res.json(members);
  });

  // ============================================
  // NEW: BETTING SYSTEM API ENDPOINTS
  // ============================================

  // Helper function to calculate team rating from players
  function getTeamRating(teamName) {
    const players = dbAll(db, 'SELECT AVG(rating) as avg_rating FROM players WHERE team = ?', [teamName]);
    if (players.length > 0 && players[0].avg_rating) {
      return players[0].avg_rating;
    }
    // Default ratings for teams without rated players
    const defaultRatings = {
      'South Africa': 72, 'South Korea': 78, 'Denmark': 82, 'Qatar': 75,
      'Australia': 76, 'Turkey': 78, 'Curaçao': 68, 'Ivory Coast': 74,
      'Ukraine': 77, 'Tunisia': 75, 'Egypt': 78, 'Iran': 76,
      'New Zealand': 68, 'Saudi Arabia': 74, 'Cape Verde': 70,
      'Austria': 80, 'Jordan': 65, 'Jamaica': 68, 'Uzbekistan': 70,
      'Ghana': 73, 'Panama': 66, 'Algeria': 74, 'Haiti': 62
    };
    return defaultRatings[teamName] || 70;
  }

  // Generate odds based on team ratings
  function generateMatchOdds(match) {
    const homeRating = getTeamRating(match.home_team);
    const awayRating = getTeamRating(match.away_team);
    const ratingDiff = homeRating - awayRating;

    // Calculate win probabilities using logistic function
    const homeWinProb = 1 / (1 + Math.pow(10, -ratingDiff / 10));
    const awayWinProb = 1 / (1 + Math.pow(10, ratingDiff / 10));
    const drawProb = 1 - homeWinProb - awayWinProb;

    // Convert to decimal odds (with bookmaker margin)
    const margin = 0.10; // 10% bookmaker margin
    const homeOdds = Math.round((1 / (homeWinProb + drawProb * 0.3)) * 100) / 100;
    const drawOdds = Math.round((1 / (drawProb + 0.1)) * 100) / 100;
    const awayOdds = Math.round((1 / (awayWinProb + drawProb * 0.3)) * 100) / 100;

    // Over/Under odds (default to 2.5 goals)
    const totalGoalsProb = 0.5 + (ratingDiff / 200); // Higher rated teams tend to score more
    const overOdds = Math.round((1 / (totalGoalsProb + 0.1)) * 100) / 100;
    const underOdds = Math.round((1 / (1 - totalGoalsProb + 0.1)) * 100) / 100;

    // Both Teams to Score
    const bttsProb = 0.45 + (ratingDiff / 100);
    const bttsYesOdds = Math.round((1 / (bttsProb + 0.1)) * 100) / 100;
    const bttsNoOdds = Math.round((1 / (1 - bttsProb + 0.1)) * 100) / 100;

    // Correct Score odds (simplified)
    const correctScores = [
      { score: '1-0', odds: Math.max(1.5, homeOdds * 0.8) },
      { score: '2-0', odds: Math.max(2.5, homeOdds * 1.2) },
      { score: '2-1', odds: Math.max(3.0, homeOdds * 1.4) },
      { score: '3-0', odds: Math.max(4.0, homeOdds * 1.6) },
      { score: '3-1', odds: Math.max(5.0, homeOdds * 1.8) },
      { score: '0-0', odds: Math.max(4.0, drawOdds * 1.2) },
      { score: '1-1', odds: Math.max(3.5, drawOdds * 1.0) },
      { score: '0-1', odds: Math.max(1.5, awayOdds * 0.8) },
      { score: '0-2', odds: Math.max(2.5, awayOdds * 1.2) },
      { score: '1-2', odds: Math.max(3.0, awayOdds * 1.4) },
    ].map(s => ({ ...s, odds: Math.round(s.odds * 100) / 100 }));

    // First Team to Score
    const firstHomeOdds = Math.round((homeWinProb / (homeWinProb + awayWinProb + 0.1)) * 200) / 100;
    const firstAwayOdds = Math.round((awayWinProb / (homeWinProb + awayWinProb + 0.1)) * 200) / 100;

    return {
      match: match,
      odds: {
        matchResult: {
          home: { selection: 'home', odds: Math.min(25, Math.max(1.1, homeOdds)), label: match.home_team + ' Win' },
          draw: { selection: 'draw', odds: Math.min(15, Math.max(2.5, drawOdds)), label: 'Draw' },
          away: { selection: 'away', odds: Math.min(25, Math.max(1.1, awayOdds)), label: match.away_team + ' Win' }
        },
        overUnder: {
          over: { selection: 'over', odds: Math.min(10, Math.max(1.4, overOdds)), label: 'Over 2.5 Goals' },
          under: { selection: 'under', odds: Math.min(10, Math.max(1.4, underOdds)), label: 'Under 2.5 Goals' }
        },
        btts: {
          yes: { selection: 'yes', odds: Math.min(8, Math.max(1.5, bttsYesOdds)), label: 'Both Teams to Score - Yes' },
          no: { selection: 'no', odds: Math.min(8, Math.max(1.5, bttsNoOdds)), label: 'Both Teams to Score - No' }
        },
        correctScore: correctScores,
        firstTeamToScore: {
          home: { selection: 'home', odds: Math.min(15, Math.max(1.3, firstHomeOdds)), label: match.home_team + ' Scores First' },
          away: { selection: 'away', odds: Math.min(15, Math.max(1.3, firstAwayOdds)), label: match.away_team + ' Scores First' }
        },
        halftimeFulltime: {
          'home-home': { selection: 'home-home', odds: Math.min(20, homeOdds * 1.5), label: 'Home/Home' },
          'home-draw': { selection: 'home-draw', odds: Math.min(18, homeOdds * drawOdds * 0.8), label: 'Home/Draw' },
          'home-away': { selection: 'home-away', odds: Math.min(30, homeOdds * awayOdds * 0.6), label: 'Home/Away' },
          'draw-home': { selection: 'draw-home', odds: Math.min(20, drawOdds * homeOdds * 0.8), label: 'Draw/Home' },
          'draw-draw': { selection: 'draw-draw', odds: Math.min(15, drawOdds * 1.5), label: 'Draw/Draw' },
          'draw-away': { selection: 'draw-away', odds: Math.min(20, drawOdds * awayOdds * 0.8), label: 'Draw/Away' },
          'away-home': { selection: 'away-home', odds: Math.min(30, awayOdds * homeOdds * 0.6), label: 'Away/Home' },
          'away-draw': { selection: 'away-draw', odds: Math.min(18, awayOdds * drawOdds * 0.8), label: 'Away/Draw' },
          'away-away': { selection: 'away-away', odds: Math.min(20, awayOdds * 1.5), label: 'Away/Away' }
        }
      }
    };
  }

  // Get match odds
  app.get('/api/matches/:id/odds', (req, res) => {
    const match = dbGet(db, 'SELECT * FROM matches WHERE id = ?', [req.params.id]);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    const odds = generateMatchOdds(match);
    res.json(odds);
  });

  // Get all upcoming matches with odds
  app.get('/api/matches/odds/all', (req, res) => {
    const matches = dbAll(db, "SELECT * FROM matches WHERE status = 'scheduled' ORDER BY match_number");
    const matchesWithOdds = matches.map(match => generateMatchOdds(match));
    res.json(matchesWithOdds);
  });

  // Place a bet
  app.post('/api/bets', (req, res) => {
    const { user_id, match_id, bet_type, selection, odds, amount } = req.body;

    // Validate minimum/maximum bet
    if (amount < 50) {
      return res.status(400).json({ error: 'Minimum bet is $50' });
    }
    if (amount > 5000) {
      return res.status(400).json({ error: 'Maximum bet is $5,000' });
    }

    // Check match status
    const match = dbGet(db, 'SELECT * FROM matches WHERE id = ?', [match_id]);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    if (match.status === 'completed') {
      return res.status(400).json({ error: 'Cannot bet on completed matches' });
    }

    // Check wallet balance
    const user = dbGet(db, 'SELECT * FROM users WHERE id = ?', [user_id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (user.wallet < amount) {
      return res.status(400).json({ error: 'Insufficient wallet balance' });
    }

    // Calculate potential payout
    const potential_payout = Math.round(amount * odds * 100) / 100;

    // Deduct from wallet
    dbRun(db, 'UPDATE users SET wallet = wallet - ? WHERE id = ?', [amount, user_id]);

    // Create bet
    db.run('INSERT INTO bets (user_id, match_id, bet_type, selection, odds, amount, potential_payout, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [user_id, match_id, bet_type, selection, odds, amount, potential_payout, 'pending']);
    saveDatabase(db);

    const bet = dbGet(db, 'SELECT * FROM bets WHERE user_id = ? AND match_id = ? AND created_at = (SELECT MAX(created_at) FROM bets WHERE user_id = ? AND match_id = ?)',
      [user_id, match_id, user_id, match_id]);

    // Record transaction
    db.run('INSERT INTO transactions (user_id, type, amount, balance_after, description) VALUES (?, ?, ?, ?, ?)',
      [user_id, 'bet_placed', -amount, user.wallet - amount, `Bet placed: ${bet_type} - ${selection}`]);
    saveDatabase(db);

    res.json({ success: true, bet, newBalance: user.wallet - amount });
  });

  // Get user's all bets
  app.get('/api/bets/user/:userId', (req, res) => {
    const bets = dbAll(db, `
      SELECT b.*, m.home_team, m.away_team, m.home_score, m.away_score, m.date, m.time, m.venue
      FROM bets b
      JOIN matches m ON b.match_id = m.id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `, [req.params.userId]);
    res.json(bets);
  });

  // Get user's active (pending) bets
  app.get('/api/bets/user/:userId/active', (req, res) => {
    const bets = dbAll(db, `
      SELECT b.*, m.home_team, m.away_team, m.home_score, m.away_score, m.date, m.time, m.venue
      FROM bets b
      JOIN matches m ON b.match_id = m.id
      WHERE b.user_id = ? AND b.status = 'pending'
      ORDER BY m.date
    `, [req.params.userId]);
    res.json(bets);
  });

  // Get user's bet history (settled bets)
  app.get('/api/bets/user/:userId/history', (req, res) => {
    const bets = dbAll(db, `
      SELECT b.*, m.home_team, m.away_team, m.home_score, m.away_score, m.date, m.time, m.venue
      FROM bets b
      JOIN matches m ON b.match_id = m.id
      WHERE b.user_id = ? AND b.status IN ('won', 'lost')
      ORDER BY b.settled_at DESC
    `, [req.params.userId]);
    res.json(bets);
  });

  // Settle bets for a match
  app.post('/api/bets/settle/:matchId', (req, res) => {
    const matchId = req.params.matchId;
    const match = dbGet(db, 'SELECT * FROM matches WHERE id = ?', [matchId]);
    
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    if (match.status !== 'completed') {
      return res.status(400).json({ error: 'Match is not completed' });
    }

    const bets = dbAll(db, 'SELECT * FROM bets WHERE match_id = ? AND status = ?', [matchId, 'pending']);
    let settledCount = 0;

    bets.forEach(bet => {
      let won = false;
      const homeScore = match.home_score;
      const awayScore = match.away_score;
      const totalGoals = homeScore + awayScore;

      switch (bet.bet_type) {
        case 'match_result':
          if (bet.selection === 'home' && homeScore > awayScore) won = true;
          else if (bet.selection === 'draw' && homeScore === awayScore) won = true;
          else if (bet.selection === 'away' && awayScore > homeScore) won = true;
          break;
        case 'over_under':
          if (bet.selection === 'over' && totalGoals > 2.5) won = true;
          else if (bet.selection === 'under' && totalGoals < 2.5) won = true;
          else if (totalGoals === 2.5) won = false; // Push - refund
          break;
        case 'btts':
          const bothScored = homeScore > 0 && awayScore > 0;
          if (bet.selection === 'yes' && bothScored) won = true;
          else if (bet.selection === 'no' && !bothScored) won = true;
          break;
        case 'correct_score':
          const correctScore = `${homeScore}-${awayScore}`;
          if (bet.selection === correctScore) won = true;
          break;
        case 'first_team_to_score':
          if (bet.selection === 'home' && homeScore > 0 && (awayScore === 0 || homeScore < awayScore)) won = true;
          else if (bet.selection === 'away' && awayScore > 0 && (homeScore === 0 || awayScore < homeScore)) won = true;
          break;
        case 'halftime_fulltime':
          // Simplified halftime logic - randomly determine halftime score
          const htHomeScore = Math.floor(Math.random() * (homeScore + 1));
          const htAwayScore = Math.floor(Math.random() * (awayScore + 1));
          const htResult = htHomeScore > htAwayScore ? 'home' : htHomeScore === htAwayScore ? 'draw' : 'away';
          const ftResult = homeScore > awayScore ? 'home' : homeScore === awayScore ? 'draw' : 'away';
          const htftSelection = `${htResult}-${ftResult}`;
          if (bet.selection === htftSelection) won = true;
          break;
      }

      // Update bet status and wallet
      const user = dbGet(db, 'SELECT * FROM users WHERE id = ?', [bet.user_id]);
      
      if (won) {
        dbRun(db, "UPDATE bets SET status = 'won', settled_at = CURRENT_TIMESTAMP WHERE id = ?", [bet.id]);
        dbRun(db, 'UPDATE users SET wallet = wallet + ? WHERE id = ?', [bet.potential_payout, bet.user_id]);
        
        // Record winning transaction
        db.run('INSERT INTO transactions (user_id, type, amount, balance_after, description) VALUES (?, ?, ?, ?, ?)',
          [bet.user_id, 'bet_won', bet.potential_payout, user.wallet + bet.potential_payout, `Bet won: ${bet.bet_type} - ${bet.selection}`]);
      } else {
        dbRun(db, "UPDATE bets SET status = 'lost', settled_at = CURRENT_TIMESTAMP WHERE id = ?", [bet.id]);
        
        // Record losing transaction
        db.run('INSERT INTO transactions (user_id, type, amount, balance_after, description) VALUES (?, ?, ?, ?, ?)',
          [bet.user_id, 'bet_lost', 0, user.wallet, `Bet lost: ${bet.bet_type} - ${bet.selection}`]);
      }
      settledCount++;
    });

    saveDatabase(db);
    res.json({ success: true, settledCount });
  });

  // Get betting leaderboard
  app.get('/api/bets/leaderboard', (req, res) => {
    const leaderboard = dbAll(db, `
      SELECT 
        u.id,
        u.username,
        COALESCE(SUM(CASE WHEN b.status = 'won' THEN b.potential_payout - b.amount ELSE 0 END), 0) as total_winnings,
        COALESCE(SUM(CASE WHEN b.status IN ('won', 'lost') THEN b.amount ELSE 0 END), 0) as total_wagered,
        COALESCE(SUM(CASE WHEN b.status = 'won' THEN 1 ELSE 0 END), 0) as total_wins,
        COALESCE(COUNT(CASE WHEN b.status IN ('won', 'lost') THEN 1 END), 0) as total_bets
      FROM users u
      LEFT JOIN bets b ON u.id = b.user_id
      GROUP BY u.id
      HAVING total_bets > 0
      ORDER BY total_winnings DESC
      LIMIT 20
    `);
    
    // Calculate profit for each user
    const result = leaderboard.map(user => ({
      ...user,
      profit: user.total_winnings - (user.total_wagered - user.total_wins),
      win_rate: user.total_bets > 0 ? Math.round((user.total_wins / user.total_bets) * 100) : 0
    })).sort((a, b) => b.profit - a.profit);

    res.json(result);
  });

  // ============================================
  // NEW: PARLAY SYSTEM API ENDPOINTS
  // ============================================

  // Create a parlay
  app.post('/api/parlays', (req, res) => {
    const { user_id, amount, legs } = req.body;

    // Validate minimum/maximum bet
    if (amount < 50) {
      return res.status(400).json({ error: 'Minimum parlay bet is $50' });
    }
    if (amount > 2000) {
      return res.status(400).json({ error: 'Maximum parlay bet is $2,000' });
    }

    // Validate leg count (2-8 legs)
    if (legs.length < 2 || legs.length > 8) {
      return res.status(400).json({ error: 'Parlay must have 2-8 legs' });
    }

    // Check wallet balance
    const user = dbGet(db, 'SELECT * FROM users WHERE id = ?', [user_id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (user.wallet < amount) {
      return res.status(400).json({ error: 'Insufficient wallet balance' });
    }

    // Calculate total odds
    const totalOdds = legs.reduce((sum, leg) => sum * leg.odds, 1);
    const potentialPayout = Math.round(amount * totalOdds * 100) / 100;

    // Create parlay
    db.run('INSERT INTO parlays (user_id, amount, total_odds, potential_payout, status) VALUES (?, ?, ?, ?, ?)',
      [user_id, amount, totalOdds, potentialPayout, 'pending']);
    saveDatabase(db);

    const parlay = dbGet(db, 'SELECT * FROM parlays WHERE user_id = ? AND created_at = (SELECT MAX(created_at) FROM parlays WHERE user_id = ?)',
      [user_id, user_id]);

    // Create parlay legs and individual bets
    legs.forEach(leg => {
      // Create individual bet for each leg
      db.run('INSERT INTO bets (user_id, match_id, bet_type, selection, odds, amount, potential_payout, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [user_id, leg.match_id, leg.bet_type, leg.selection, leg.odds, amount, Math.round(amount * leg.odds * 100) / 100, 'pending']);
      
      // Create parlay leg
      db.run('INSERT INTO parlay_legs (parlay_id, match_id, bet_type, selection, odds, result) VALUES (?, ?, ?, ?, ?, ?)',
        [parlay.id, leg.match_id, leg.bet_type, leg.selection, leg.odds, 'pending']);
    });

    // Deduct from wallet
    dbRun(db, 'UPDATE users SET wallet = wallet - ? WHERE id = ?', [amount, user_id]);
    
    // Record transaction
    db.run('INSERT INTO transactions (user_id, type, amount, balance_after, description) VALUES (?, ?, ?, ?, ?)',
      [user_id, 'parlay_placed', -amount, user.wallet - amount, `Parlay placed: ${legs.length} legs, $${amount}`]);
    
    saveDatabase(db);

    res.json({ success: true, parlay, legs: legs.length, newBalance: user.wallet - amount });
  });

  // Get user's parlays
  app.get('/api/parlays/user/:userId', (req, res) => {
    const parlays = dbAll(db, `
      SELECT * FROM parlays WHERE user_id = ? ORDER BY created_at DESC
    `, [req.params.userId]);
    
    // Get legs for each parlay
    const result = parlays.map(parlay => {
      const legs = dbAll(db, `
        SELECT pl.*, m.home_team, m.away_team, m.home_score, m.away_score
        FROM parlay_legs pl
        JOIN matches m ON pl.match_id = m.id
        WHERE pl.parlay_id = ?
      `, [parlay.id]);
      return { ...parlay, legs };
    });
    
    res.json(result);
  });

  // Settle parlay legs for a match
  app.post('/api/parlays/settle/:matchId', (req, res) => {
    const matchId = req.params.matchId;
    const match = dbGet(db, 'SELECT * FROM matches WHERE id = ?', [matchId]);
    
    if (!match || match.status !== 'completed') {
      return res.status(400).json({ error: 'Match not found or not completed' });
    }

    const legs = dbAll(db, `
      SELECT pl.*, p.user_id, p.amount, p.total_odds
      FROM parlay_legs pl
      JOIN parlays p ON pl.parlay_id = p.id
      WHERE pl.match_id = ? AND pl.result = 'pending'
    `, [matchId]);

    const homeScore = match.home_score;
    const awayScore = match.away_score;
    const totalGoals = homeScore + awayScore;
    let settledCount = 0;

    // Group legs by parlay
    const parlaysToSettle = {};
    legs.forEach(leg => {
      if (!parlaysToSettle[leg.parlay_id]) {
        parlaysToSettle[leg.parlay_id] = { legs: [], user_id: leg.user_id, amount: leg.amount, total_odds: leg.total_odds };
      }
      parlaysToSettle[leg.parlay_id].legs.push(leg);
    });

    // Process each parlay
    Object.entries(parlaysToSettle).forEach(([parlayId, parlayData]) => {
      let allLegsWon = true;
      let anyLegLost = false;

      parlayData.legs.forEach(leg => {
        let won = false;
        
        switch (leg.bet_type) {
          case 'match_result':
            if (leg.selection === 'home' && homeScore > awayScore) won = true;
            else if (leg.selection === 'draw' && homeScore === awayScore) won = true;
            else if (leg.selection === 'away' && awayScore > homeScore) won = true;
            break;
          case 'over_under':
            if (leg.selection === 'over' && totalGoals > 2.5) won = true;
            else if (leg.selection === 'under' && totalGoals < 2.5) won = true;
            break;
          case 'btts':
            const bothScored = homeScore > 0 && awayScore > 0;
            if (leg.selection === 'yes' && bothScored) won = true;
            else if (leg.selection === 'no' && !bothScored) won = true;
            break;
          case 'correct_score':
            if (leg.selection === `${homeScore}-${awayScore}`) won = true;
            break;
          case 'first_team_to_score':
            if (leg.selection === 'home' && homeScore > 0) won = true;
            else if (leg.selection === 'away' && awayScore > 0) won = true;
            break;
        }

        if (won) {
          dbRun(db, "UPDATE parlay_legs SET result = 'won' WHERE id = ?", [leg.id]);
        } else {
          dbRun(db, "UPDATE parlay_legs SET result = 'lost' WHERE id = ?", [leg.id]);
          anyLegLost = true;
        }
        settledCount++;
      });

      // Check if all legs are settled and determine parlay result
      const allLegsSettled = dbAll(db, 'SELECT COUNT(*) as count FROM parlay_legs WHERE parlay_id = ? AND result != ?', [parlayId, 'pending']);
      const pendingLegs = dbAll(db, 'SELECT COUNT(*) as count FROM parlay_legs WHERE parlay_id = ? AND result = ?', [parlayId, 'pending']);

      if (pendingLegs[0].count === 0) {
        const wonLegs = dbAll(db, "SELECT COUNT(*) as count FROM parlay_legs WHERE parlay_id = ? AND result = 'won'", [parlayId]);
        const lostLegs = dbAll(db, "SELECT COUNT(*) as count FROM parlay_legs WHERE parlay_id = ? AND result = 'lost'", [parlayId]);
        
        if (lostLegs[0].count > 0) {
          // Parlay lost
          dbRun(db, "UPDATE parlays SET status = 'lost' WHERE id = ?", [parlayId]);
          const user = dbGet(db, 'SELECT * FROM users WHERE id = ?', [parlayData.user_id]);
          db.run('INSERT INTO transactions (user_id, type, amount, balance_after, description) VALUES (?, ?, ?, ?, ?)',
            [parlayData.user_id, 'parlay_lost', 0, user.wallet, `Parlay lost: ${lostLegs[0].count} leg(s) lost`]);
        } else if (wonLegs[0].count === parlayData.legs.length) {
          // Parlay won!
          const parlay = dbGet(db, 'SELECT * FROM parlays WHERE id = ?', [parlayId]);
          dbRun(db, "UPDATE parlays SET status = 'won' WHERE id = ?", [parlayId]);
          
          const user = dbGet(db, 'SELECT * FROM users WHERE id = ?', [parlayData.user_id]);
          dbRun(db, 'UPDATE users SET wallet = wallet + ? WHERE id = ?', [parlay.potential_payout, parlayData.user_id]);
          
          db.run('INSERT INTO transactions (user_id, type, amount, balance_after, description) VALUES (?, ?, ?, ?, ?)',
            [parlayData.user_id, 'parlay_won', parlay.potential_payout, user.wallet + parlay.potential_payout, `Parlay won: ${wonLegs[0].count} legs`]);
        }
      }
    });

    saveDatabase(db);
    res.json({ success: true, settledCount });
  });

  // ============================================
  // NEW: FANTASY POINTS SYSTEM API ENDPOINTS
  // ============================================

  // Calculate fantasy points for a match
  app.post('/api/fantasy/calculate/:matchId', (req, res) => {
    const matchId = req.params.matchId;
    const match = dbGet(db, 'SELECT * FROM matches WHERE id = ?', [matchId]);
    
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }

    // Get all leagues
    const leagues = dbAll(db, 'SELECT * FROM leagues');
    
    // Get players from both teams
    const teamPlayers = dbAll(db, `
      SELECT * FROM players WHERE team IN (?, ?) ORDER BY rating DESC
    `, [match.home_team, match.away_team]);

    // Generate random player stats for the match
    const homePlayers = teamPlayers.filter(p => p.team === match.home_team);
    const awayPlayers = teamPlayers.filter(p => p.team === match.away_team);
    
    // Distribute goals among players
    let homeGoals = match.home_score;
    let awayGoals = match.away_score;
    
    const playerStats = [];
    
    // Home team goals
    homePlayers.forEach(player => {
      let goals = 0;
      let assists = 0;
      
      if (homeGoals > 0 && Math.random() < 0.7) {
        goals = Math.min(homeGoals, Math.floor(Math.random() * 2) + 1);
        homeGoals -= goals;
      }
      
      if (goals > 0 && homeGoals > 0 && Math.random() < 0.5) {
        assists = Math.min(homeGoals, Math.floor(Math.random() * 2));
        homeGoals -= assists;
      }
      
      // Random cards
      const yellowCard = Math.random() < 0.15;
      const redCard = !yellowCard && Math.random() < 0.02;
      
      playerStats.push({
        player,
        goals,
        assists,
        yellowCard,
        redCard,
        cleanSheet: match.away_score === 0 && player.position !== 'FWD'
      });
    });

    // Away team goals
    awayPlayers.forEach(player => {
      let goals = 0;
      let assists = 0;
      
      if (awayGoals > 0 && Math.random() < 0.7) {
        goals = Math.min(awayGoals, Math.floor(Math.random() * 2) + 1);
        awayGoals -= goals;
      }
      
      if (goals > 0 && awayGoals > 0 && Math.random() < 0.5) {
        assists = Math.min(awayGoals, Math.floor(Math.random() * 2));
        awayGoals -= assists;
      }
      
      const yellowCard = Math.random() < 0.15;
      const redCard = !yellowCard && Math.random() < 0.02;
      
      playerStats.push({
        player,
        goals,
        assists,
        yellowCard,
        redCard,
        cleanSheet: match.home_score === 0 && player.position !== 'FWD'
      });
    });

    // Calculate fantasy points for each player in each league
    const results = [];
    const won = match.home_score > match.away_score ? 'home' : match.home_score === match.away_score ? 'draw' : 'away';
    const winningTeam = won === 'home' ? match.home_team : won === 'away' ? match.away_team : null;

    leagues.forEach(league => {
      playerStats.forEach(stat => {
        let points = 0;
        const breakdown = [];

        // Goal points by position
        if (stat.goals > 0) {
          const goalPoints = stat.player.position === 'FWD' ? 4 : stat.player.position === 'MID' ? 5 : stat.player.position === 'DEF' ? 6 : 7;
          points += stat.goals * goalPoints;
          breakdown.push(`${stat.goals} goal(s): +${stat.goals * goalPoints}`);
        }

        // Assist points
        if (stat.assists > 0) {
          points += stat.assists * 3;
          breakdown.push(`${stat.assists} assist(s): +${stat.assists * 3}`);
        }

        // Clean sheet points
        if (stat.cleanSheet) {
          const csPoints = stat.player.position === 'GK' ? 5 : stat.player.position === 'DEF' ? 4 : stat.player.position === 'MID' ? 1 : 0;
          if (csPoints > 0) {
            points += csPoints;
            breakdown.push(`Clean sheet: +${csPoints}`);
          }
        }

        // Win/draw points
        if (winningTeam && stat.player.team === winningTeam) {
          points += 2;
          breakdown.push('Winning team: +2');
        } else if (won === 'draw') {
          points += 1;
          breakdown.push('Drawing team: +1');
        }

        // Man of the match (random)
        const isMotm = Math.random() < 0.1;
        if (isMotm) {
          points += 3;
          breakdown.push('Man of the Match: +3');
        }

        // Card deductions
        if (stat.yellowCard) {
          points -= 1;
          breakdown.push('Yellow card: -1');
        }
        if (stat.redCard) {
          points -= 3;
          breakdown.push('Red card: -3');
        }

        // Update player stats in database
        dbRun(db, 'UPDATE players SET goals = goals + ?, assists = assists + ? WHERE id = ?', 
          [stat.goals, stat.assists, stat.player.id]);

        // Store fantasy points
        if (points !== 0 || breakdown.length > 0) {
          db.run('INSERT INTO fantasy_points (player_id, match_id, league_id, points, breakdown) VALUES (?, ?, ?, ?, ?)',
            [stat.player.id, matchId, league.id, points, JSON.stringify(breakdown)]);
          results.push({
            player: stat.player,
            league: league.name,
            points,
            breakdown
          });
        }
      });
    });

    saveDatabase(db);
    res.json({ success: true, match, results });
  });

  // Get user's fantasy points for a league
  app.get('/api/fantasy/points/:userId/:leagueId', (req, res) => {
    const { userId, leagueId } = req.params;
    
    const roster = dbAll(db, `
      SELECT r.*, p.name, p.team, p.position, p.rating
      FROM rosters r
      JOIN players p ON r.player_id = p.id
      WHERE r.user_id = ? AND r.league_id = ?
    `, [userId, leagueId]);

    if (roster.length === 0) {
      return res.json({ players: [], totalPoints: 0 });
    }

    const playerIds = roster.map(r => r.player_id);
    const points = dbAll(db, `
      SELECT player_id, SUM(points) as total_points, COUNT(*) as matches
      FROM fantasy_points
      WHERE player_id IN (${playerIds.join(',')}) AND league_id = ?
      GROUP BY player_id
    `, [leagueId]);

    const rosterWithPoints = roster.map(player => {
      const playerPoints = points.find(p => p.player_id === player.player_id);
      return {
        ...player,
        fantasyPoints: playerPoints ? playerPoints.total_points : 0,
        matches: playerPoints ? playerPoints.matches : 0
      };
    });

    const totalPoints = rosterWithPoints.reduce((sum, p) => sum + p.fantasyPoints, 0);

    res.json({ players: rosterWithPoints, totalPoints });
  });

  // Get fantasy leaderboard for a league
  app.get('/api/fantasy/leaderboard/:leagueId', (req, res) => {
    const { leagueId } = req.params;
    
    const members = dbAll(db, `
      SELECT u.id, u.username
      FROM users u
      JOIN league_members lm ON u.id = lm.user_id
      WHERE lm.league_id = ?
    `, [leagueId]);

    const leaderboard = members.map(member => {
      const roster = dbAll(db, `
        SELECT player_id FROM rosters WHERE user_id = ? AND league_id = ?
      `, [member.id, leagueId]);

      if (roster.length === 0) {
        return { ...member, totalPoints: 0, playerCount: 0 };
      }

      const playerIds = roster.map(r => r.player_id);
      const points = dbAll(db, `
        SELECT COALESCE(SUM(points), 0) as total_points
        FROM fantasy_points
        WHERE player_id IN (${playerIds.join(',')}) AND league_id = ?
      `, [leagueId]);

      return {
        ...member,
        totalPoints: points[0]?.total_points || 0,
        playerCount: roster.length
      };
    });

    const result = leaderboard.sort((a, b) => b.totalPoints - a.totalPoints);
    res.json(result);
  });

  // Get player's fantasy stats
  app.get('/api/fantasy/player/:playerId/stats', (req, res) => {
    const stats = dbAll(db, `
      SELECT fp.*, m.home_team, m.away_team, m.home_score, m.away_score, m.date
      FROM fantasy_points fp
      JOIN matches m ON fp.match_id = m.id
      WHERE fp.player_id = ?
      ORDER BY m.date DESC
    `, [req.params.playerId]);

    const totals = dbAll(db, `
      SELECT SUM(points) as total_points, COUNT(*) as matches
      FROM fantasy_points
      WHERE player_id = ?
    `, [req.params.playerId]);

    res.json({ matches: stats, totals: totals[0] });
  });

  // ============================================
  // NEW: TRANSACTION API ENDPOINTS
  // ============================================

  // Get user's transaction history
  app.get('/api/transactions/:userId', (req, res) => {
    const transactions = dbAll(db, `
      SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC
    `, [req.params.userId]);
    res.json(transactions);
  });

  // Get user's transaction summary
  app.get('/api/transactions/:userId/summary', (req, res) => {
    const summary = dbAll(db, `
      SELECT 
        COALESCE(SUM(CASE WHEN type = 'bet_placed' THEN ABS(amount) ELSE 0 END), 0) as total_wagered,
        COALESCE(SUM(CASE WHEN type = 'bet_won' THEN amount ELSE 0 END), 0) as total_won,
        COALESCE(SUM(CASE WHEN type = 'parlay_placed' THEN ABS(amount) ELSE 0 END), 0) as total_parlay_wagered,
        COALESCE(SUM(CASE WHEN type = 'parlay_won' THEN amount ELSE 0 END), 0) as total_parlay_won,
        COUNT(CASE WHEN type = 'bet_won' THEN 1 END) as bet_wins,
        COUNT(CASE WHEN type = 'bet_lost' THEN 1 END) as bet_losses,
        COUNT(CASE WHEN type = 'parlay_won' THEN 1 END) as parlay_wins,
        COUNT(CASE WHEN type = 'parlay_lost' THEN 1 END) as parlay_losses
      FROM transactions
      WHERE user_id = ?
    `, [req.params.userId]);

    const user = dbGet(db, 'SELECT wallet FROM users WHERE id = ?', [req.params.userId]);
    
    const s = summary[0];
    const totalWagered = s.total_wagered + s.total_parlay_wagered;
    const totalWon = s.total_won + s.total_parlay_won;
    
    res.json({
      totalWagered,
      totalWon,
      netProfit: totalWon - totalWagered,
      betWins: s.bet_wins,
      betLosses: s.bet_losses,
      parlayWins: s.parlay_wins,
      parlayLosses: s.parlay_losses,
      currentBalance: user?.wallet || 0
    });
  });

  // ============================================
  // ENHANCED: SIMULATE MATCH & SIMULATE ALL
  // ============================================

  // Enhanced simulate single match
  app.post('/api/simulate/:matchId', (req, res) => {
    const match = dbGet(db, 'SELECT * FROM matches WHERE id = ?', [req.params.matchId]);
    
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    
    if (match.status === 'completed') {
      return res.status(400).json({ error: 'Match already completed' });
    }

    // Generate realistic scores based on team ratings
    const homeRating = getTeamRating(match.home_team);
    const awayRating = getTeamRating(match.away_team);
    const ratingDiff = homeRating - awayRating;
    
    // Base goals with randomness
    const baseHomeGoals = Math.max(0, Math.round((ratingDiff / 20) + (Math.random() * 1.5)));
    const baseAwayGoals = Math.max(0, Math.round((-ratingDiff / 20) + (Math.random() * 1.5)));
    
    const home_score = Math.min(5, baseHomeGoals + Math.floor(Math.random() * 2));
    const away_score = Math.min(5, baseAwayGoals + Math.floor(Math.random() * 2));
    
    dbRun(db, 'UPDATE matches SET home_score = ?, away_score = ?, status = ? WHERE id = ?', [home_score, away_score, 'completed', req.params.matchId]);

    // Auto-calculate fantasy points
    const leagues = dbAll(db, 'SELECT * FROM leagues');
    const teamPlayers = dbAll(db, `
      SELECT * FROM players WHERE team IN (?, ?) ORDER BY rating DESC
    `, [match.home_team, match.away_team]);

    const homePlayers = teamPlayers.filter(p => p.team === match.home_team);
    const awayPlayers = teamPlayers.filter(p => p.team === match.away_team);
    
    let homeGoals = home_score;
    let awayGoals = away_score;
    
    const won = home_score > away_score ? 'home' : home_score === away_score ? 'draw' : 'away';
    const winningTeam = won === 'home' ? match.home_team : won === 'away' ? match.away_team : null;

    leagues.forEach(league => {
      // Home team players
      homePlayers.forEach(player => {
        let goals = 0;
        let assists = 0;
        
        if (homeGoals > 0 && Math.random() < 0.6) {
          goals = Math.min(homeGoals, Math.floor(Math.random() * 2) + 1);
          homeGoals -= goals;
        }
        
        if (goals > 0 && homeGoals > 0 && Math.random() < 0.4) {
          assists = Math.min(homeGoals, 1);
          homeGoals -= assists;
        }
        
        const yellowCard = Math.random() < 0.12;
        const redCard = !yellowCard && Math.random() < 0.01;
        const cleanSheet = away_score === 0 && player.position !== 'FWD';
        
        let points = 0;
        const breakdown = [];

        if (goals > 0) {
          const gp = player.position === 'FWD' ? 4 : player.position === 'MID' ? 5 : player.position === 'DEF' ? 6 : 7;
          points += goals * gp;
          breakdown.push(`${goals} goal(s): +${goals * gp}`);
        }
        if (assists > 0) {
          points += assists * 3;
          breakdown.push(`${assists} assist(s): +${assists * 3}`);
        }
        if (cleanSheet) {
          const cs = player.position === 'GK' ? 5 : player.position === 'DEF' ? 4 : player.position === 'MID' ? 1 : 0;
          if (cs > 0) { points += cs; breakdown.push(`Clean sheet: +${cs}`); }
        }
        if (winningTeam === match.home_team) { points += 2; breakdown.push('Win: +2'); }
        else if (won === 'draw') { points += 1; breakdown.push('Draw: +1'); }
        if (Math.random() < 0.08) { points += 3; breakdown.push('MOTM: +3'); }
        if (yellowCard) { points -= 1; breakdown.push('Yellow: -1'); }
        if (redCard) { points -= 3; breakdown.push('Red: -3'); }

        if (goals > 0 || assists > 0) {
          dbRun(db, 'UPDATE players SET goals = goals + ?, assists = assists + ? WHERE id = ?', [goals, assists, player.id]);
        }

        if (points !== 0 || breakdown.length > 0) {
          db.run('INSERT INTO fantasy_points (player_id, match_id, league_id, points, breakdown) VALUES (?, ?, ?, ?, ?)',
            [player.id, match.id, league.id, points, JSON.stringify(breakdown)]);
        }
      });

      // Away team players
      awayPlayers.forEach(player => {
        let goals = 0;
        let assists = 0;
        
        if (awayGoals > 0 && Math.random() < 0.6) {
          goals = Math.min(awayGoals, Math.floor(Math.random() * 2) + 1);
          awayGoals -= goals;
        }
        
        if (goals > 0 && awayGoals > 0 && Math.random() < 0.4) {
          assists = Math.min(awayGoals, 1);
          awayGoals -= assists;
        }
        
        const yellowCard = Math.random() < 0.12;
        const redCard = !yellowCard && Math.random() < 0.01;
        const cleanSheet = home_score === 0 && player.position !== 'FWD';
        
        let points = 0;
        const breakdown = [];

        if (goals > 0) {
          const gp = player.position === 'FWD' ? 4 : player.position === 'MID' ? 5 : player.position === 'DEF' ? 6 : 7;
          points += goals * gp;
          breakdown.push(`${goals} goal(s): +${goals * gp}`);
        }
        if (assists > 0) {
          points += assists * 3;
          breakdown.push(`${assists} assist(s): +${assists * 3}`);
        }
        if (cleanSheet) {
          const cs = player.position === 'GK' ? 5 : player.position === 'DEF' ? 4 : player.position === 'MID' ? 1 : 0;
          if (cs > 0) { points += cs; breakdown.push(`Clean sheet: +${cs}`); }
        }
        if (winningTeam === match.away_team) { points += 2; breakdown.push('Win: +2'); }
        else if (won === 'draw') { points += 1; breakdown.push('Draw: +1'); }
        if (Math.random() < 0.08) { points += 3; breakdown.push('MOTM: +3'); }
        if (yellowCard) { points -= 1; breakdown.push('Yellow: -1'); }
        if (redCard) { points -= 3; breakdown.push('Red: -3'); }

        if (goals > 0 || assists > 0) {
          dbRun(db, 'UPDATE players SET goals = goals + ?, assists = assists + ? WHERE id = ?', [goals, assists, player.id]);
        }

        if (points !== 0 || breakdown.length > 0) {
          db.run('INSERT INTO fantasy_points (player_id, match_id, league_id, points, breakdown) VALUES (?, ?, ?, ?, ?)',
            [player.id, match.id, league.id, points, JSON.stringify(breakdown)]);
        }
      });
    });

    // Auto-settle bets
    const bets = dbAll(db, 'SELECT * FROM bets WHERE match_id = ? AND status = ?', [match.id, 'pending']);
    bets.forEach(bet => {
      let won = false;
      const totalGoals = home_score + away_score;

      switch (bet.bet_type) {
        case 'match_result':
          if (bet.selection === 'home' && home_score > away_score) won = true;
          else if (bet.selection === 'draw' && home_score === away_score) won = true;
          else if (bet.selection === 'away' && away_score > home_score) won = true;
          break;
        case 'over_under':
          if (bet.selection === 'over' && totalGoals > 2.5) won = true;
          else if (bet.selection === 'under' && totalGoals < 2.5) won = true;
          break;
        case 'btts':
          if (bet.selection === 'yes' && home_score > 0 && away_score > 0) won = true;
          else if (bet.selection === 'no' && (home_score === 0 || away_score === 0)) won = true;
          break;
        case 'correct_score':
          if (bet.selection === `${home_score}-${away_score}`) won = true;
          break;
      }

      const user = dbGet(db, 'SELECT * FROM users WHERE id = ?', [bet.user_id]);
      
      if (won) {
        dbRun(db, "UPDATE bets SET status = 'won', settled_at = CURRENT_TIMESTAMP WHERE id = ?", [bet.id]);
        dbRun(db, 'UPDATE users SET wallet = wallet + ? WHERE id = ?', [bet.potential_payout, bet.user_id]);
        db.run('INSERT INTO transactions (user_id, type, amount, balance_after, description) VALUES (?, ?, ?, ?, ?)',
          [bet.user_id, 'bet_won', bet.potential_payout, user.wallet + bet.potential_payout, `Bet won: ${bet.selection}`]);
      } else {
        dbRun(db, "UPDATE bets SET status = 'lost', settled_at = CURRENT_TIMESTAMP WHERE id = ?", [bet.id]);
      }
    });

    // Auto-settle parlays
    const parlayLegs = dbAll(db, `
      SELECT pl.*, p.user_id, p.amount, p.total_odds, p.potential_payout
      FROM parlay_legs pl
      JOIN parlays p ON pl.parlay_id = p.id
      WHERE pl.match_id = ? AND pl.result = 'pending'
    `, [match.id]);

    const parlaysToCheck = {};
    parlayLegs.forEach(leg => {
      if (!parlaysToCheck[leg.parlay_id]) {
        parlaysToCheck[leg.parlay_id] = { legs: [], user_id: leg.user_id };
      }
      parlaysToCheck[leg.parlay_id].legs.push(leg);
    });

    Object.entries(parlaysToCheck).forEach(([parlayId, data]) => {
      let won = true;
      data.legs.forEach(leg => {
        let legWon = false;
        const totalGoals = home_score + away_score;

        switch (leg.bet_type) {
          case 'match_result':
            if (leg.selection === 'home' && home_score > away_score) legWon = true;
            else if (leg.selection === 'draw' && home_score === away_score) legWon = true;
            else if (leg.selection === 'away' && away_score > home_score) legWon = true;
            break;
          case 'over_under':
            if (leg.selection === 'over' && totalGoals > 2.5) legWon = true;
            else if (leg.selection === 'under' && totalGoals < 2.5) legWon = true;
            break;
          case 'btts':
            if (leg.selection === 'yes' && home_score > 0 && away_score > 0) legWon = true;
            else if (leg.selection === 'no' && (home_score === 0 || away_score === 0)) legWon = true;
            break;
          case 'correct_score':
            if (leg.selection === `${home_score}-${away_score}`) legWon = true;
            break;
        }

        dbRun(db, "UPDATE parlay_legs SET result = ? WHERE id = ?", [legWon ? 'won' : 'lost', leg.id]);

        if (!legWon) won = false;
      });

      const pendingCount = dbGet(db, 'SELECT COUNT(*) as count FROM parlay_legs WHERE parlay_id = ? AND result = ?', [parlayId, 'pending']);
      if (pendingCount.count === 0) {
        const parlay = dbGet(db, 'SELECT * FROM parlays WHERE id = ?', [parlayId]);
        const user = dbGet(db, 'SELECT * FROM users WHERE id = ?', [data.user_id]);

        if (won) {
          dbRun(db, "UPDATE parlays SET status = 'won' WHERE id = ?", [parlayId]);
          dbRun(db, 'UPDATE users SET wallet = wallet + ? WHERE id = ?', [parlay.potential_payout, data.user_id]);
          db.run('INSERT INTO transactions (user_id, type, amount, balance_after, description) VALUES (?, ?, ?, ?, ?)',
            [data.user_id, 'parlay_won', parlay.potential_payout, user.wallet + parlay.potential_payout, 'Parlay won']);
        } else {
          dbRun(db, "UPDATE parlays SET status = 'lost' WHERE id = ?", [parlayId]);
        }
      }
    });

    saveDatabase(db);
    
    res.json({ 
      success: true, 
      home_score, 
      away_score,
      match: { ...match, home_score, away_score, status: 'completed' }
    });
  });

  // Simulate all scheduled matches
  app.post('/api/simulate-all', (req, res) => {
    const matches = dbAll(db, "SELECT * FROM matches WHERE status = 'scheduled' ORDER BY match_number");
    let completed = 0;
    const results = [];

    matches.forEach(match => {
      const homeRating = getTeamRating(match.home_team);
      const awayRating = getTeamRating(match.away_team);
      const ratingDiff = homeRating - awayRating;
      
      const baseHomeGoals = Math.max(0, Math.round((ratingDiff / 20) + (Math.random() * 1.5)));
      const baseAwayGoals = Math.max(0, Math.round((-ratingDiff / 20) + (Math.random() * 1.5)));
      
      const home_score = Math.min(5, baseHomeGoals + Math.floor(Math.random() * 2));
      const away_score = Math.min(5, baseAwayGoals + Math.floor(Math.random() * 2));
      
      dbRun(db, 'UPDATE matches SET home_score = ?, away_score = ?, status = ? WHERE id = ?', [home_score, away_score, 'completed', match.id]);

      // Calculate fantasy points
      const leagues = dbAll(db, 'SELECT * FROM leagues');
      const teamPlayers = dbAll(db, `SELECT * FROM players WHERE team IN (?, ?)`, [match.home_team, match.away_team]);
      
      const won = home_score > away_score ? 'home' : home_score === away_score ? 'draw' : 'away';
      const winningTeam = won === 'home' ? match.home_team : won === 'away' ? match.away_team : null;

      leagues.forEach(league => {
        teamPlayers.forEach(player => {
          const isHome = player.team === match.home_team;
          let goals = 0, assists = 0;
          const teamGoals = isHome ? home_score : away_score;
          
          if (teamGoals > 0 && Math.random() < 0.5) {
            goals = Math.min(teamGoals, Math.floor(Math.random() * 2) + 1);
          }
          if (goals > 0 && Math.random() < 0.3) assists = 1;
          
          const yellowCard = Math.random() < 0.1;
          const cleanSheet = (isHome ? away_score : home_score) === 0 && player.position !== 'FWD';
          
          let points = 0, breakdown = [];
          const gp = player.position === 'FWD' ? 4 : player.position === 'MID' ? 5 : player.position === 'DEF' ? 6 : 7;
          if (goals > 0) { points += goals * gp; breakdown.push(`${goals}g: +${goals*gp}`); }
          if (assists > 0) { points += 3; breakdown.push(`1a: +3`); }
          if (cleanSheet) { const cs = player.position === 'GK' ? 5 : player.position === 'DEF' ? 4 : player.position === 'MID' ? 1 : 0; if (cs>0){points+=cs;breakdown.push(`CS: +${cs}`);}}
          if (winningTeam === player.team) {points+=2;breakdown.push('W: +2');}
          else if (won==='draw'){points+=1;breakdown.push('D: +1');}
          if (Math.random() < 0.05) {points+=3;breakdown.push('MOTM: +3');}
          if (yellowCard){points-=1;breakdown.push('Y: -1');}

          if (goals > 0 || assists > 0) {
            dbRun(db, 'UPDATE players SET goals = goals + ?, assists = assists + ? WHERE id = ?', [goals, assists, player.id]);
          }
          
          if (points !== 0) {
            db.run('INSERT INTO fantasy_points (player_id, match_id, league_id, points, breakdown) VALUES (?, ?, ?, ?, ?)',
              [player.id, match.id, league.id, points, JSON.stringify(breakdown)]);
          }
        });
      });

      // Settle bets
      const bets = dbAll(db, 'SELECT * FROM bets WHERE match_id = ? AND status = ?', [match.id, 'pending']);
      bets.forEach(bet => {
        let won = false;
        const tg = home_score + away_score;
        if (bet.bet_type === 'match_result') {
          if (bet.selection === 'home' && home_score > away_score) won = true;
          else if (bet.selection === 'draw' && home_score === away_score) won = true;
          else if (bet.selection === 'away' && away_score > home_score) won = true;
        } else if (bet.bet_type === 'over_under') {
          if (bet.selection === 'over' && tg > 2.5) won = true;
          else if (bet.selection === 'under' && tg < 2.5) won = true;
        } else if (bet.bet_type === 'btts') {
          if (bet.selection === 'yes' && home_score > 0 && away_score > 0) won = true;
          else if (bet.selection === 'no' && (home_score === 0 || away_score === 0)) won = true;
        } else if (bet.bet_type === 'correct_score') {
          if (bet.selection === `${home_score}-${away_score}`) won = true;
        }

        const user = dbGet(db, 'SELECT * FROM users WHERE id = ?', [bet.user_id]);
        if (won) {
          dbRun(db, "UPDATE bets SET status = 'won', settled_at = CURRENT_TIMESTAMP WHERE id = ?", [bet.id]);
          dbRun(db, 'UPDATE users SET wallet = wallet + ? WHERE id = ?', [bet.potential_payout, bet.user_id]);
          db.run('INSERT INTO transactions (user_id, type, amount, balance_after, description) VALUES (?, ?, ?, ?, ?)',
            [bet.user_id, 'bet_won', bet.potential_payout, user.wallet + bet.potential_payout, 'Bet won']);
        } else {
          dbRun(db, "UPDATE bets SET status = 'lost', settled_at = CURRENT_TIMESTAMP WHERE id = ?", [bet.id]);
        }
      });

      // Settle parlays
      const parlayLegs = dbAll(db, `SELECT pl.*, p.user_id FROM parlay_legs pl JOIN parlays p ON pl.parlay_id = p.id WHERE pl.match_id = ? AND pl.result = 'pending'`, [match.id]);
      const parlaysMap = {};
      parlayLegs.forEach(leg => {
        if (!parlaysMap[leg.parlay_id]) parlaysMap[leg.parlay_id] = { legs: [], user_id: leg.user_id };
        parlaysMap[leg.parlay_id].legs.push(leg);
      });
      
      Object.entries(parlaysMap).forEach(([parlayId, data]) => {
        let allWon = true;
        data.legs.forEach(leg => {
          let won = false;
          const tg = home_score + away_score;
          if (leg.bet_type === 'match_result') {
            if (leg.selection === 'home' && home_score > away_score) won = true;
            else if (leg.selection === 'draw' && home_score === away_score) won = true;
          if (leg.selection === 'away' && away_score > home_score) won = true;
          } else if (leg.bet_type === 'over_under') {
            if (leg.selection === 'over' && tg > 2.5) won = true;
            else if (leg.selection === 'under' && tg < 2.5) won = true;
          } else if (leg.bet_type === 'btts') {
            if (leg.selection === 'yes' && home_score > 0 && away_score > 0) won = true;
            else if (leg.selection === 'no' && (home_score === 0 || away_score === 0)) won = true;
          } else if (leg.bet_type === 'correct_score') {
            if (leg.selection === `${home_score}-${away_score}`) won = true;
          }
          dbRun(db, "UPDATE parlay_legs SET result = ? WHERE id = ?", [won ? 'won' : 'lost', leg.id]);
          if (!won) allWon = false;
        });

        const pending = dbGet(db, 'SELECT COUNT(*) as c FROM parlay_legs WHERE parlay_id = ? AND result = ?', [parlayId, 'pending']);
        if (pending.c === 0) {
          const parlay = dbGet(db, 'SELECT * FROM parlays WHERE id = ?', [parlayId]);
          const user = dbGet(db, 'SELECT * FROM users WHERE id = ?', [data.user_id]);
          if (allWon) {
            dbRun(db, "UPDATE parlays SET status = 'won' WHERE id = ?", [parlayId]);
            dbRun(db, 'UPDATE users SET wallet = wallet + ? WHERE id = ?', [parlay.potential_payout, data.user_id]);
            db.run('INSERT INTO transactions (user_id, type, amount, balance_after, description) VALUES (?, ?, ?, ?, ?)',
              [data.user_id, 'parlay_won', parlay.potential_payout, user.wallet + parlay.potential_payout, 'Parlay won']);
          } else {
            dbRun(db, "UPDATE parlays SET status = 'lost' WHERE id = ?", [parlayId]);
          }
        }
      });

      results.push({ match: match.id, home_score, away_score });
      completed++;
    });

    saveDatabase(db);
    res.json({ success: true, completed, results });
  });

  // Serve static files in production
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../frontend/dist')));
    
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);

