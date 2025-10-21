const mongoose = require("mongoose");
require("dotenv").config();
const app = require("./app");
const PORT = process.env.PORT;

mongoose.connect(process.env.MONGO_URL).then(function () {
  app.listen(PORT);
  console.log("listening to PORT :", PORT);
});
