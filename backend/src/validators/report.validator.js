import { param, query } from "express-validator";
import { isValidDate, todayDate } from "../utils/date.js";

export const reportValidator = [
  param("type")
    .isIn(["daily", "month-to-date", "monthly"])
    .withMessage("Please select a valid report type."),

  query("date")
    .optional()
    .custom((value) => {
      if (!isValidDate(value)) {
        throw new Error("Please enter a valid date.");
      }

      if (value > todayDate()) {
        throw new Error("Date cannot be in the future.");
      }

      return true;
    }),
];