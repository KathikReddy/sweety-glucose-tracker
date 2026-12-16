import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { reportValidator } from "../validators/report.validator.js";
import { getReport } from "../controllers/report.controller.js";

const router = Router();

router.use(authenticate);

router.get(
  "/:type",
  reportValidator,
  validate,
  getReport
);

export default router;