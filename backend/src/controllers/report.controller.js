import pool from "../config/db.js";
import { todayDate } from "../utils/date.js";
import { getReportRange } from "../utils/report.js";
import { SLOT_LABELS } from "../utils/constants.js";

export const getReport = async (req, res, next) => {
  try {
    const type = req.params.type;
    const selectedDate = req.query.date || todayDate();

    const { startDate, endDate } = getReportRange(
      type,
      selectedDate
    );

    const params = [
      req.user.id,
      startDate,
      endDate,
    ];

    const result = await pool.query(
      `SELECT id, reading_date::text, time_slot, value
       FROM readings
       WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3
       ORDER BY reading_date ASC,
       CASE time_slot
         WHEN 'morning' THEN 1
         WHEN 'after_breakfast' THEN 2
         WHEN 'after_lunch' THEN 3
         WHEN 'after_dinner' THEN 4
       END`,
      params
    );

    const readings = result.rows.map((reading) => ({
      ...reading,
      slot_label: SLOT_LABELS[reading.time_slot],
    }));

    const count = readings.length;

    let highest = null;
    let lowest = null;
    let average = null;

    if (count > 0) {
      let total = 0;
      highest = readings[0].value;
      lowest = readings[0].value;

      for (const reading of readings) {
        total += reading.value;
        highest = Math.max(highest, reading.value);
        lowest = Math.min(lowest, reading.value);
      }

      average = Number((total / count).toFixed(1));
    }

    res.json({
      type,
      selectedDate,
      dateRange: {
        startDate,
        endDate,
      },
      summary: {
        highest,
        lowest,
        average,
        count,
      },
      readings,
      message:
        count === 0
          ? "No readings recorded for this period."
          : "Report generated successfully.",
    });
  } catch (error) {
    next(error);
  }
};