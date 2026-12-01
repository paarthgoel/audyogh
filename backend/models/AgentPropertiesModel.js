const mongoose = require("mongoose");

const AgentPropertiesSchema = new mongoose.Schema(
  {
    agent_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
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
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
    },
    price: {
      type: Number,
    },
    address: {
      type: String,
    },
    lat: {
      type: Number,
    },
    lng: {
      type: Number,
    },
    amenities: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Amenity",
    },
    city: {
      type: String,
      lowercase: true,
      trim: true,
    },
    state: {
      type: String,
      lowercase: true,
      trim: true,
    },
    country: {
      type: String,
      lowercase: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const AgentProperties = mongoose.model(
  "AgentProperties",
  AgentPropertiesSchema
);

module.exports = AgentProperties;
