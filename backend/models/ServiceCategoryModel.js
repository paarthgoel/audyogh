// models/Property.js
const mongoose = require("mongoose");

const ServiceCategorySchema = new mongoose.Schema({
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
  postedDate: {
    type: Date,
    default: Date.now,
  },
  mainImage: {
    type: String,
    required: true,
  },
  icon: {
    type: String,
  },
  isPrimary: {
    type: Boolean,
    default: false,
  },
  services: [{ // This field stores references to Service documents
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
}],
}, { timestamps: true });

module.exports = mongoose.model("ServiceCategory", ServiceCategorySchema);
