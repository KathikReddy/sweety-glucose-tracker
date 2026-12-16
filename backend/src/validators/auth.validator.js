import { body } from "express-validator";

export const registerValidator = [
  body("name")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must contain 2 to 100 characters."),

  body("email")
    .isString()
    .bail()
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email address.")
    .customSanitizer((email) => email.toLowerCase()),

  body("password")
    .isString()
    .bail()
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters.")
    .custom((password) => {
      if (Buffer.byteLength(password, "utf8") > 72) {
        throw new Error("Password must not exceed 72 bytes.");
      }
      return true;
    }),
];

export const loginValidator = [
  body("email")
    .isString()
    .bail()
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email address.")
    .customSanitizer((email) => email.toLowerCase()),

  body("password")
    .isString()
    .bail()
    .notEmpty()
    .withMessage("Please enter your password.")
    .custom((password) => Buffer.byteLength(password, "utf8") <= 72)
    .withMessage("Invalid password."),
];