const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const courseSchema = new Schema({
  title: String,
  description: String,
  imageUrl: String,
  price: String,
  creatorId: {
    type: mongoose.Types.ObjectId,
    ref: "admin",
  },
});

module.exports = mongoose.model("course", courseSchema);
