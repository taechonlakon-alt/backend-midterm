import { serve } from "@hono/node-server";
import { Hono } from "hono";
import db from "./db/index.js";

const app = new Hono();


app.get("/", (c) => c.text("Flight CRUD is running"));


app.get("/flights", (c) => {
  const flights = db.prepare("SELECT * FROM flights").all();
  return c.json({ data: flights });
});


app.get("/flights/:id", (c) => {
  const id = Number(c.req.param("id"));
  const flight = db
    .prepare("SELECT * FROM flights WHERE FlightID = ?")
    .get(id);

  if (!flight) return c.json({ message: "NOT_FOUND" }, 404);
  return c.json({ data: flight });
});


app.post("/flights", async (c) => {
  const body = await c.req.json();

  try {
    const info = db.prepare(
      `INSERT INTO flights
      (FlightNumber, Departure, Arrival, Date, Status)
      VALUES (?, ?, ?, ?, ?)`
    ).run(
      body.FlightNumber,
      body.Departure,
      body.Arrival,
      body.Date,
      body.Status
    );

    const created = db
      .prepare("SELECT * FROM flights WHERE FlightID = ?")
      .get(info.lastInsertRowid);

    return c.json({ data: created }, 201);
  } catch (e: any) {
    if (String(e.message).includes("UNIQUE")) {
      return c.json({ message: "FLIGHT_NUMBER_ALREADY_EXISTS" }, 409);
    }
    return c.json({ message: "INTERNAL_ERROR" }, 500);
  }
});


app.put("/flights/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const body = await c.req.json();

  const exists = db
    .prepare("SELECT 1 FROM flights WHERE FlightID = ?")
    .get(id);
  if (!exists) return c.json({ message: "NOT_FOUND" }, 404);

  db.prepare(
    `UPDATE flights
     SET FlightNumber = ?, Departure = ?, Arrival = ?, Date = ?, Status = ?
     WHERE FlightID = ?`
  ).run(
    body.FlightNumber,
    body.Departure,
    body.Arrival,
    body.Date,
    body.Status,
    id
  );

  const updated = db
    .prepare("SELECT * FROM flights WHERE FlightID = ?")
    .get(id);

  return c.json({ data: updated });
});


app.delete("/flights/:id", (c) => {
  const id = Number(c.req.param("id"));

  const info = db
    .prepare("DELETE FROM flights WHERE FlightID = ?")
    .run(id);

  if (info.changes === 0)
    return c.json({ message: "NOT_FOUND" }, 404);

  return c.json({ message: "DELETED" });
});


serve(
  { fetch: app.fetch, port: 3000 },
  (info) => {
    console.log(`Server running at http://localhost:${info.port}`);
  }
);
