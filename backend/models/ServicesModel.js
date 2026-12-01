// models/Property.js
const mongoose = require("mongoose");

const ServiceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxlength: 100,
    trim: true,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  description: {
    type: String,
  },
  details: {
    type: Map,
    required: true,
  },
  postedDate: {
    type: Date,
    default: Date.now,
  },
  mainImage: {
    type: String,
    required: true,
  },
  city: {
    type: String,
  },
  state: {
    type: String,
  },
  country: {
    type: String,
  },
  serviceCategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ServiceCategory",
  },
}, { timestamps: true });

module.exports = mongoose.model("Service", ServiceSchema);
