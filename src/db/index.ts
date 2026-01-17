
import Database from "better-sqlite3";


const db = new Database("app.db", {
  verbose: console.log, 
});


db.exec(`
CREATE TABLE IF NOT EXISTS flights (
  FlightID INTEGER PRIMARY KEY AUTOINCREMENT,
  FlightNumber TEXT NOT NULL UNIQUE,
  Departure TEXT NOT NULL,
  Arrival TEXT NOT NULL,
  Date TEXT NOT NULL,
  Status TEXT NOT NULL
);
`);

export default db;
