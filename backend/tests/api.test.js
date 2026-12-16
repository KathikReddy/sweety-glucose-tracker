import "dotenv/config";
import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
} from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";
import app from "../src/app.js";
import pool from "../src/config/db.js";
import { todayDate } from "../src/utils/date.js";

const runId = randomUUID();

const email = `test-${runId}@example.com`;
const secondEmail = `test-second-${runId}@example.com`;
const password = "SweetyTest123!";

const date = todayDate();
const monthStart = `${date.slice(0, 7)}-01`;

const previousMonthEnd = new Date(
  `${monthStart}T12:00:00Z`
);

previousMonthEnd.setUTCDate(0);

const previousEnd = previousMonthEnd
  .toISOString()
  .slice(0, 10);

const previousStart = `${previousEnd.slice(0, 7)}-01`;

const future = new Date(`${date}T12:00:00Z`);
future.setUTCDate(future.getUTCDate() + 1);
const futureDate = future.toISOString().slice(0, 10);

let token;
let secondToken;
let readingId;

const auth = (value = token) => ({
  Authorization: `Bearer ${value}`,
});

const reading = (overrides = {}) => ({
  reading_date: date,
  time_slot: "morning",
  value: 98,
  ...overrides,
});

beforeAll(async () => {
  await pool.query("SELECT 1");

  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Integration Test Patient",
      email,
      password,
    });

  expect(response.status).toBe(201);

  token = response.body.token;

  const secondResponse = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Second Test Patient",
      email: secondEmail,
      password,
    });

  expect(secondResponse.status).toBe(201);

  secondToken = secondResponse.body.token;
}, 30000);

afterAll(async () => {
  try {
    await pool.query(
      "DELETE FROM users WHERE email IN ($1, $2)",
      [email, secondEmail]
    );
  } finally {
    await pool.end();
  }
}, 30000);

describe("Authentication API", () => {
  it("01 - Health endpoint is operational", async () => {
    const response = await request(app)
      .get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
  });

  it("02 - Registers users successfully", () => {
    expect(token).toBeTruthy();
    expect(secondToken).toBeTruthy();
  });

  it("03 - Rejects duplicate email registration", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Duplicate Patient",
        email,
        password,
      });

    expect(response.status).toBe(409);
  });

  it("04 - Rejects invalid email", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Invalid Patient",
        email: "invalid-email",
        password,
      });

    expect(response.status).toBe(400);
  });

  it("05 - Rejects weak password", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Invalid Patient",
        email,
        password: "123",
      });

    expect(response.status).toBe(400);
  });

  it("06 - Logs in with valid credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email, password });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeTruthy();
    expect(response.body.user.email).toBe(email);
    expect(response.body.user.password_hash).toBeUndefined();
  });

  it("07 - Rejects incorrect password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email,
        password: "IncorrectPassword123",
      });

    expect(response.status).toBe(401);
  });

  it("08 - Returns authenticated user profile", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set(auth());

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe(email);
    expect(response.body.user.password_hash).toBeUndefined();
  });

  it("09 - Rejects requests without authentication", async () => {
    const response = await request(app)
      .get("/api/readings");

    expect(response.status).toBe(401);
  });

  it("10 - Rejects invalid JWT", async () => {
    const response = await request(app)
      .get("/api/readings")
      .set(auth("invalid-token"));

    expect(response.status).toBe(401);
  });

  it("11 - Stores hashed passwords", async () => {
    const result = await pool.query(
      "SELECT password_hash FROM users WHERE email = $1",
      [email]
    );

    const hash = result.rows[0].password_hash;

    expect(hash).not.toBe(password);
    expect(hash).toMatch(/^\$2[aby]\$/);
  });
});

describe("Reading validation", () => {
  it("12 - Rejects missing glucose value", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send({
        reading_date: date,
        time_slot: "morning",
      });

    expect(response.status).toBe(400);
  });

  it("13 - Rejects values below 40", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send(reading({ value: 39 }));

    expect(response.status).toBe(400);
  });

  it("14 - Rejects values above 600", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send(reading({ value: 601 }));

    expect(response.status).toBe(400);
  });

  it("15 - Rejects decimal values", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send(reading({ value: 98.5 }));

    expect(response.status).toBe(400);
  });

  it("16 - Rejects nonnumeric glucose values", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send(reading({ value: "abc" }));

    expect(response.status).toBe(400);
  });

  it("17 - Rejects future dates", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send(reading({ reading_date: futureDate }));

    expect(response.status).toBe(400);
  });

  it("18 - Rejects invalid calendar dates", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send(reading({ reading_date: "2026-02-30" }));

    expect(response.status).toBe(400);
  });

  it("19 - Rejects invalid time slots", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send(reading({ time_slot: "midnight" }));

    expect(response.status).toBe(400);
  });

  it("20 - Rejects invalid reading IDs", async () => {
    const response = await request(app)
      .get("/api/readings/invalid-id")
      .set(auth());

    expect(response.status).toBe(400);
  });
});

describe("Reading CRUD and data isolation", () => {
  it("21 - Creates a valid glucose reading", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send(reading());

    expect(response.status).toBe(201);
    expect(response.body.reading.value).toBe(98);

    readingId = response.body.reading.id;
  });

  it("22 - Retrieves a reading by ID", async () => {
    const response = await request(app)
      .get(`/api/readings/${readingId}`)
      .set(auth());

    expect(response.status).toBe(200);
    expect(response.body.reading.id).toBe(readingId);
  });

  it("23 - Rejects duplicate daily time slots", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send(reading());

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/already have/i);
  });

  it("24 - Updates an existing reading", async () => {
    const response = await request(app)
      .put(`/api/readings/${readingId}`)
      .set(auth())
      .send(reading({ value: 100 }));

    expect(response.status).toBe(200);
    expect(response.body.reading.value).toBe(100);
  });

  it("25 - Creates the remaining three daily readings", async () => {
    const entries = [
      ["after_breakfast", 130],
      ["after_lunch", 150],
      ["after_dinner", 120],
    ];

    for (const [time_slot, value] of entries) {
      const response = await request(app)
        .post("/api/readings")
        .set(auth())
        .send(reading({ time_slot, value }));

      expect(response.status).toBe(201);
    }
  });

  it("26 - Enforces maximum four readings per day", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send(reading());

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/only 4 readings/i);
  });

  it("27 - Returns all four readings for selected date", async () => {
    const response = await request(app)
      .get("/api/readings")
      .query({ date })
      .set(auth());

    expect(response.status).toBe(200);
    expect(response.body.readings).toHaveLength(4);
    expect(response.body.pagination.total).toBe(4);
  });

  it("28 - Supports pagination", async () => {
    const response = await request(app)
      .get("/api/readings")
      .query({ page: 1, limit: 2 })
      .set(auth());

    expect(response.status).toBe(200);
    expect(response.body.readings).toHaveLength(2);

    expect(response.body.pagination).toEqual({
      page: 1,
      limit: 2,
      total: 4,
      totalPages: 2,
    });
  });

  it("29 - Rejects invalid pagination", async () => {
    const response = await request(app)
      .get("/api/readings")
      .query({ page: 0, limit: 101 })
      .set(auth());

    expect(response.status).toBe(400);
  });

  it("30 - Prevents reading another user's record", async () => {
    const response = await request(app)
      .get(`/api/readings/${readingId}`)
      .set(auth(secondToken));

    expect(response.status).toBe(404);
  });

  it("31 - Prevents updating another user's record", async () => {
    const response = await request(app)
      .put(`/api/readings/${readingId}`)
      .set(auth(secondToken))
      .send(reading({ value: 200 }));

    expect(response.status).toBe(404);
  });

  it("32 - Prevents deleting another user's record", async () => {
    const response = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set(auth(secondToken));

    expect(response.status).toBe(404);
  });

  it("33 - Keeps reading lists isolated by user", async () => {
    const response = await request(app)
      .get("/api/readings")
      .set(auth(secondToken));

    expect(response.status).toBe(200);
    expect(response.body.readings).toHaveLength(0);
    expect(response.body.pagination.total).toBe(0);
  });

  it("34 - Accepts minimum glucose boundary of 40", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send(
        reading({
          reading_date: previousStart,
          value: 40,
        })
      );

    expect(response.status).toBe(201);
    expect(response.body.reading.value).toBe(40);
  });

  it("35 - Accepts maximum glucose boundary of 600", async () => {
    const response = await request(app)
      .post("/api/readings")
      .set(auth())
      .send(
        reading({
          reading_date: previousEnd,
          time_slot: "after_dinner",
          value: 600,
        })
      );

    expect(response.status).toBe(201);
    expect(response.body.reading.value).toBe(600);
  });
});

describe("Reports and analytics", () => {
  it("36 - Calculates correct daily statistics", async () => {
    const response = await request(app)
      .get("/api/reports/daily")
      .query({ date })
      .set(auth());

    expect(response.status).toBe(200);

    expect(response.body.summary).toEqual({
      highest: 150,
      lowest: 100,
      average: 125,
      count: 4,
    });

    expect(response.body.readings).toHaveLength(4);
    expect(response.body.readings[0].slot_label).toBeTruthy();
  });

  it("37 - Calculates correct month-to-date statistics", async () => {
    const response = await request(app)
      .get("/api/reports/month-to-date")
      .query({ date })
      .set(auth());

    expect(response.status).toBe(200);

    expect(response.body.dateRange).toEqual({
      startDate: monthStart,
      endDate: date,
    });

    expect(response.body.summary).toEqual({
      highest: 150,
      lowest: 100,
      average: 125,
      count: 4,
    });
  });

  it("38 - Generates the complete previous-month report", async () => {
    const response = await request(app)
      .get("/api/reports/monthly")
      .query({ date })
      .set(auth());

    expect(response.status).toBe(200);

    expect(response.body.dateRange).toEqual({
      startDate: previousStart,
      endDate: previousEnd,
    });

    expect(response.body.summary).toEqual({
      highest: 600,
      lowest: 40,
      average: 320,
      count: 2,
    });
  });

  it("39 - Returns friendly empty reports", async () => {
    const response = await request(app)
      .get("/api/reports/daily")
      .query({ date })
      .set(auth(secondToken));

    expect(response.status).toBe(200);

    expect(response.body.summary).toEqual({
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    });

    expect(response.body.readings).toHaveLength(0);
    expect(response.body.message).toMatch(/no readings/i);
  });

  it("40 - Rejects unsupported report types", async () => {
    const response = await request(app)
      .get("/api/reports/yearly")
      .query({ date })
      .set(auth());

    expect(response.status).toBe(400);
  });

  it("41 - Rejects invalid report dates", async () => {
    const response = await request(app)
      .get("/api/reports/daily")
      .query({ date: "invalid-date" })
      .set(auth());

    expect(response.status).toBe(400);
  });

  it("42 - Protects report endpoints", async () => {
    const response = await request(app)
      .get("/api/reports/daily")
      .query({ date });

    expect(response.status).toBe(401);
  });

  it("43 - Deletes an owned reading", async () => {
    const response = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set(auth());

    expect(response.status).toBe(200);
  });

  it("44 - Returns 404 for deleted readings", async () => {
    const response = await request(app)
      .get(`/api/readings/${readingId}`)
      .set(auth());

    expect(response.status).toBe(404);
  });

  it("45 - Recalculates reports after deletion", async () => {
    const response = await request(app)
      .get("/api/reports/daily")
      .query({ date })
      .set(auth());

    expect(response.status).toBe(200);

    expect(response.body.summary).toEqual({
      highest: 150,
      lowest: 120,
      average: 133.3,
      count: 3,
    });
  });
});