import bcrypt from "bcrypt";
import pool from "../src/config/db.js";
import { todayDate } from "../src/utils/date.js";

const email = "demo@sweety.example";
const password = "SweetyDemo123";

const slots = [
  "morning",
  "after_breakfast",
  "after_lunch",
  "after_dinner",
];

const baseValues = [98, 132, 156, 128];

let client;

try {
  client = await pool.connect();

  await client.query("BEGIN");

  const passwordHash = await bcrypt.hash(password, 12);

  const userResult = await client.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (email)
     DO UPDATE SET
       name = EXCLUDED.name,
       password_hash = EXCLUDED.password_hash,
       updated_at = NOW()
     RETURNING id`,
    ["Demo Patient", email, passwordHash]
  );

  const userId = userResult.rows[0].id;

  const today = new Date(`${todayDate()}T00:00:00Z`);

  const previousMonthStart = new Date(
    Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth() - 1,
      1
    )
  );

  let inserted = 0;

  for (
    let date = new Date(previousMonthStart);
    date <= today;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    const readingDate = date.toISOString().slice(0, 10);

    for (let i = 0; i < slots.length; i++) {
      const variation =
        ((date.getUTCDate() * 7 + i * 3) % 25) - 12;

      const value =
        readingDate === todayDate()
          ? baseValues[i]
          : baseValues[i] + variation;

      const result = await client.query(
        `INSERT INTO readings
         (user_id, reading_date, time_slot, value)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT
         (user_id, reading_date, time_slot)
         DO NOTHING`,
        [userId, readingDate, slots[i], value]
      );

      inserted += result.rowCount;
    }
  }

  await client.query("COMMIT");

  const count = await client.query(
    `SELECT COUNT(*)::int AS total
     FROM readings
     WHERE user_id = $1`,
    [userId]
  );

  console.log("Demo data seeded successfully.");
  console.log("Email:", email);
  console.log("Password:", password);
  console.log("New readings inserted:", inserted);
  console.log("Total demo readings:", count.rows[0].total);
} catch (error) {
  if (client) {
    await client.query("ROLLBACK");
  }

  console.error("Seed failed:", error.message);
  process.exitCode = 1;
} finally {
  if (client) {
    client.release();
  }

  await pool.end();
}