const mongoose = require("mongoose");

const CategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
});

const TabSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    categories: [CategorySchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Tab", TabSchema);
