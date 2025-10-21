const bcrypt = require("bcrypt");
const userModel = require("../models/user.model");
const { userRouter } = require("../routes/user.routes");
const { z } = require("zod");

function loginValidation(req, res, next) {
  const url = req.url.toString();

  let requiredBody;

  if (url.includes("signup")) {
    requiredBody = z.object({
      email: z.email().min(3).max(100),
      password: z
        .string()
        .min(3)
        .max(20)
        .regex(/[A-Z]/, "must contain one uppercase letter")
        .regex(/[a-z]/, "must contain one lowercase letter")
        .regex(/\d/, "must contain at least one digit")
        .regex(
          /[@$!%*?&]/,
          "password must contain at least one special character"
        ),
      firstName: z.string().min(2).max(15),
      lastName: z.string().min(2).max(15),
    });
  } else if (url.includes("signin")) {
    requiredBody = z.object({
      email: z.email().min(3).max(100),
      password: z
        .string()
        .min(3)
        .max(20)
        .regex(/[A-Z]/, "must contain one uppercase letter")
        .regex(/[a-z]/, "must contain one lowercase letter")
        .regex(/\d/, "must contain at least one digit")
        .regex(
          /[@$!%*?&]/,
          "password must contain at least one special character"
        ),
    });
  }

  const parsedBody = requiredBody.safeParse(req.body);

  if (!parsedBody.success) {
    res.status(403).json({
      error: parsedBody.error,
    });
  } else {
    next();
  }
}

module.exports = { loginValidation };
