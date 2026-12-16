import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

import {
  readingValidator,
  readingIdValidator,
  listReadingsValidator,
} from "../validators/reading.validator.js";

import {
  createReading,
  getReadings,
  getReadingById,
  updateReading,
  deleteReading,
} from "../controllers/reading.controller.js";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  listReadingsValidator,
  validate,
  getReadings
);

router.post(
  "/",
  readingValidator,
  validate,
  createReading
);

router.get(
  "/:id",
  readingIdValidator,
  validate,
  getReadingById
);

router.put(
  "/:id",
  readingIdValidator,
  readingValidator,
  validate,
  updateReading
);

router.delete(
  "/:id",
  readingIdValidator,
  validate,
  deleteReading
);

export default router;