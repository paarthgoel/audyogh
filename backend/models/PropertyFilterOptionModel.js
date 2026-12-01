const mongoose = require("mongoose");
const { FilterEnum } = require("../utils/ModelsEnum");

FilterEnum;

const PropertyFilterOptionSchema = new mongoose.Schema(
  {
    filter: {
      type: String,
      lowercase: true,
    },
    filterValue: {
      type: String,
      lowercase: true,
    },
  },
  {
    timestamps: true,
  }
);

const PropertyFilterOption = mongoose.model(
  "PropertyFilterOption",
  PropertyFilterOptionSchema
);

module.exports = PropertyFilterOption;
