import { body, param, query } from "express-validator";
import { TIME_SLOTS } from "../utils/constants.js";
import { todayDate, isValidDate } from "../utils/date.js";

export const readingValidator = [
  body("reading_date")
    .custom((value) => {
      if (!isValidDate(value)) {
        throw new Error("Please enter a valid date.");
      }

      if (value > todayDate()) {
        throw new Error("Date cannot be in the future.");
      }

      return true;
    }),

  body("time_slot")
    .isIn(TIME_SLOTS)
    .withMessage("Please select a valid time slot."),

  body("value")
    .custom((value) => {
      if (
        value === undefined ||
        value === null ||
        value === ""
      ) {
        throw new Error("Please enter a glucose value.");
      }

      if (
        !["number", "string"].includes(typeof value) ||
        !/^\d+$/.test(String(value)) ||
        !Number.isInteger(Number(value)) ||
        Number(value) < 40 ||
        Number(value) > 600
      ) {
        throw new Error(
          "Value must be a whole number between 40 and 600 mg/dl."
        );
      }

      return true;
    })
    .toInt(),
];

export const readingIdValidator = [
  param("id")
    .isUUID()
    .withMessage("Invalid reading ID."),
];

export const listReadingsValidator = [
  query("page")
    .optional()
    .isInt({ min: 1, max: 100000 })
    .withMessage("Page must be a positive integer.")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100.")
    .toInt(),

  query("date")
    .optional()
    .custom(isValidDate)
    .withMessage("Please enter a valid date."),
];