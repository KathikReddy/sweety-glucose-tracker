import pool from "../config/db.js";
import { SLOT_LABELS } from "../utils/constants.js";

const duplicateMessage = (slot, date) => {
  return `You already have an ${SLOT_LABELS[slot]} reading for ${date}.`;
};

const handleDuplicate = async (req, res, next, error) => {
  if (error.code !== "23505") {
    return next(error);
  }

  try {
    const { reading_date, time_slot } = req.body;

    const result = await pool.query(
      `SELECT COUNT(*)::int AS count
       FROM readings
       WHERE user_id = $1
       AND reading_date = $2
       AND id IS DISTINCT FROM $3::uuid`,
      [
        req.user.id,
        reading_date,
        req.params.id || null,
      ]
    );

    if (result.rows[0].count >= 4) {
      return res.status(409).json({
        message: "You can add only 4 readings per day.",
      });
    }

    return res.status(409).json({
      message: duplicateMessage(time_slot, reading_date),
    });
  } catch (err) {
    next(err);
  }
};

export const createReading = async (req, res, next) => {
  try {
    const { reading_date, time_slot, value } = req.body;

    const result = await pool.query(
      `INSERT INTO readings
       (user_id, reading_date, time_slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING id, reading_date::text, time_slot,
                 value, created_at, updated_at`,
      [req.user.id, reading_date, time_slot, value]
    );

    res.status(201).json({
      message: "Reading added successfully.",
      reading: result.rows[0],
    });
  } catch (error) {
    return handleDuplicate(req, res, next, error);
  }
};

export const getReadings = async (req, res, next) => {
  try {
    const page = Number(req.query.page || 1);
const limit = Number(req.query.limit || 20);
    const offset = (page - 1) * limit;

    const params = [req.user.id];
    let condition = "WHERE user_id = $1";

    if (req.query.date) {
      params.push(req.query.date);
      condition += ` AND reading_date = $${params.length}`;
    }

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM readings ${condition}`,
      params
    );

    const total = countResult.rows[0].total;

    params.push(limit, offset);

    const result = await pool.query(
      `SELECT id, reading_date::text, time_slot,
              value, created_at, updated_at
       FROM readings
       ${condition}
       ORDER BY reading_date DESC,
       CASE time_slot
         WHEN 'morning' THEN 1
         WHEN 'after_breakfast' THEN 2
         WHEN 'after_lunch' THEN 3
         WHEN 'after_dinner' THEN 4
       END
       LIMIT $${params.length - 1}
       OFFSET $${params.length}`,
      params
    );

    res.json({
      readings: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getReadingById = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, reading_date::text, time_slot,
              value, created_at, updated_at
       FROM readings
       WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Reading not found.",
      });
    }

    res.json({ reading: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

export const updateReading = async (req, res, next) => {
  try {
    const { reading_date, time_slot, value } = req.body;

    const result = await pool.query(
      `UPDATE readings
       SET reading_date = $1,
           time_slot = $2,
           value = $3,
           updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING id, reading_date::text, time_slot,
                 value, created_at, updated_at`,
      [
        reading_date,
        time_slot,
        value,
        req.params.id,
        req.user.id,
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Reading not found.",
      });
    }

    res.json({
      message: "Reading updated successfully.",
      reading: result.rows[0],
    });
  } catch (error) {
    return handleDuplicate(req, res, next, error);
  }
};

export const deleteReading = async (req, res, next) => {
  try {
    const result = await pool.query(
      `DELETE FROM readings
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Reading not found.",
      });
    }

    res.json({
      message: "Reading deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};