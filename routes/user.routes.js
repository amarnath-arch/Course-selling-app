const { Router } = require("express");
const userRouter = Router();
exports.userRouter = userRouter;
require("dotenv").config({ path: __dirname + "../.env" });

const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const { loginValidation } = require("../Auth/loginValidation");

userRouter.post("/signin", loginValidation, async (req, res) => {
  const { email, password } = req.body;

  // check if the user exists or not
  let foundUser;
  try {
    foundUser = await userModel.findOne({
      email,
    });
    if (!foundUser) {
      res.status(403).json({
        error: "User not found",
      });
    }
  } catch (err) {
    res.status(500).json({
      error: "server error",
    });
  }
  // get the user from the database
  const passwordMatch = await bcrypt.compare(password, foundUser.password);

  if (!passwordMatch) {
    res.status(403).json({
      error: "Wrong credentials",
    });
  } else {
    const token = jwt.sign(
      {
        userId: foundUser._id.toString(),
      },
      process.env.JWT_SECRET
    );

    console.log("token is : ", token);

    res.status(200).json({
      data: {
        token,
      },
    });
  }
});

userRouter.post("/signup", loginValidation, async (req, res) => {
  const { email, password, firstName, lastName } = req.body;

  // check if the email already exists or not
  try {
    const foundUser = await userModel.findOne({
      email,
    });

    if (foundUser) {
      res.status(403).json({
        error: "user already exists",
      });
    }
  } catch (err) {
    res.status(500).json({
      message: "server error",
    });
  }

  // hash the password and store it in database.
  const hashedPassword = await bcrypt.hash(password, 6);

  try {
    await userModel.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
    });

    res.status(200).json({
      message: "Signup Successful",
    });
  } catch (err) {
    res.status(500).json({
      message: "error creating the user",
    });
  }
});

module.exports = userRouter;
