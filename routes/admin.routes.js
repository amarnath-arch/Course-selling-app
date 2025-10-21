const { Router } = require("express");
const adminRouter = Router();
const { z } = require("zod");
const { loginValidation } = require("../Auth/loginValidation");
const adminModel = require("../models/admin.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const courseModel = require("../models/course.model");

adminRouter.post("/signup", loginValidation, async (req, res) => {
  // let's say there is a individual signup section for admin as well
  const { email, password, firstName, lastName } = req.body;

  // check if the admin already exists or not
  try {
    const foundAdmin = await adminModel.findOne({
      email,
    });

    if (foundAdmin) {
      res.status(403).json({
        error: "admin already exists",
      });
    }
  } catch (err) {
    res.status(500).json({
      message: "server error",
    });
  }

  // hash the password and store it in db
  const hashedPassword = await bcrypt.hash(password, 6);

  try {
    await adminModel.create({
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
      message: "error creating the admin",
    });
  }
});

adminRouter.post("/signin", loginValidation, async (req, res) => {
  const { email, password } = req.body;

  // check if the admin exists or not
  let foundAdmin;
  try {
    foundAdmin = await adminModel.findOne({
      email,
    });
    if (!foundAdmin) {
      res.status(403).json({
        error: "Admin not found",
      });
    }
  } catch (err) {
    res.status(500).json({
      error: "server error",
    });
  }

  // get the user from the database
  const passwordMatch = await bcrypt.compare(password, foundAdmin.password);

  if (!passwordMatch) {
    res.status(403).json({
      error: "Wrong credentials",
    });
  } else {
    const token = jwt.sign(
      {
        adminId: foundAdmin._id.toString(),
        role: "admin",
      },
      process.env.ADMIN_JWT_SECRET
    );

    console.log("token is : ", token);

    res.status(200).json({
      data: {
        token,
      },
    });
  }
});

function adminAuth(req, res, next) {
  try {
    const token = req.headers.authorization.split(" ")[1];
    if (token) {
      req.user = jwt.verify(token, process.env.ADMIN_JWT_SECRET);
      next();
    } else {
      res.status(403).json({
        error: "Unauthorized: No token provided",
      });
    }
  } catch (err) {
    res.status(403).json({
      error: "Unauthorized: No token provided",
    });
  }
}

async function isValidCourse(req, res, next) {
  const courseId = req.params.courseId;

  const foundCourse = await courseModel.findOne({
    _id: courseId,
  });

  if (foundCourse) {
    next();
  } else {
    res.status(411).json({
      error: "Invalid course ID",
    });
  }
}

adminRouter.post("/course", adminAuth, async (req, res) => {
  // user name , password
  const admin = req.user;

  const { title, description, imageUrl, price } = req.body;

  const bodySchema = z.object({
    title: z.string(),
    description: z.string(),
    imageUrl: z.string(),
    price: z.string(),
  });

  const parsedBody = z.safeParse(bodySchema, req.body);

  if (!parsedBody.success) {
    res.status(411).json({
      error: "Wrong Input",
    });
  }

  try {
    const course = await courseModel.create({
      title,
      description,
      imageUrl,
      price,
      creatorId: admin.adminId,
    });

    res.status(200).json({
      message: "course created Successfully",
      data: {
        courseId: course._id.toString(),
      },
    });
  } catch (err) {
    res.status(500).json({
      error: err,
    });
  }
});

adminRouter.put(
  "/course/:courseId",
  adminAuth,
  isValidCourse,
  async (req, res) => {
    const admin = req.user;
    const courseId = req.params.courseId;
    const { title, description, imageUrl, price } = req.body;

    const bodySchema = z.object({
      title: z.string(),
      description: z.string(),
      imageUrl: z.string(),
      price: z.string(),
    });

    const parsedBody = z.safeParse(bodySchema, req.body);

    if (!parsedBody.success) {
      res.status(411).json({
        error: "Wrong Input",
      });
    }

    try {
      console.log("I adfafa here");
      console.log(courseId);
      console.log(admin.adminId);

      const foundCourse = await courseModel.findOne({
        _id: courseId,
        creatorId: admin.adminId,
      });

      console.log(foundCourse);

      await courseModel.updateOne(
        {
          _id: courseId,
          creatorId: admin.adminId,
        },
        {
          title,
          description,
          imageUrl,
          price,
          creatorId: admin.adminId,
        }
      );

      res.status(200).json({
        message: "course created Successfully",
        data: {
          courseId,
        },
      });
    } catch (err) {
      res.status(500).json({
        error: err,
      });
    }
  }
);

adminRouter.get("/course/bulk", adminAuth, async (req, res) => {
  try {
    const coursesFound = await courseModel.find({
      creatorId: req.user.adminId,
    });

    res.status(200).json({
      data: {
        courses: coursesFound,
      },
    });
  } catch (err) {
    res.status(500).json({
      error: err,
    });
  }
});

module.exports = adminRouter;
