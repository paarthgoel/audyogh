// models/Property.js
const mongoose = require("mongoose");
const { PLOT_SIZE } = require("../constants");
const PropertySchema = new mongoose.Schema({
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
  details: {
    type: Map,
    required: true,
  },
  postedDate: {
    type: Date,
    default: Date.now,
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
  postalCode: {
    type: String,
  },
  contactName: {
    type: String,
  },
  contactPhone: {
    type: String,
  },
  contactEmail: {
    type: String,
  },
  mainImage: {
    type: String,
    required: true,
  },
  images: [
    {
      type: String,
      required: true,
    },
  ],
  isReadyToPublish: {
    type: Boolean,
    default: true,
  },
  category: {
    type: String,
  },
  subCategory: {
    type: String,
  },
  parkType: {
    type: [String],
  },
  logo: {
    type: String,
  },
  brochure: {
    type: [String],
  },
  incentives: {
    type: [String],
  },
  greenRating: {
    type: [String],
    enum: ["platinum", "gold", "silver"],
    required: true,
  },
  nearestHighway: {
    type: String,
  },
  nearestHighwayDistance: {
    type: Number,
  },
  nearestAirport: {
    type: String,
  },
  nearestAirportDistance: {
    type: Number,
  },
  nearestRailway: {
    type: String,
  },
  nearestRailwayDistance: {
    type: Number,
  },
  nearestSeaPort: {
    type: String,
  },
  nearestSeaPortDistance: {
    type: Number,
  },
  nearestCity: {
    type: String,
  },
  nearestCityDistance: {
    type: Number,
  },
  parkArea: {
    type: Number,
  },
  parkAreaUnit: {
    type: String,
    enum: ["acres", "hectares"],
  },
  parkOwnership: {
    type: String,
    enum: ["private", "public", "public-private", "cooperative", "joint-venture", "government", "other"],
  },
  plotSize: {
    type: [Number],
    enum: [PLOT_SIZE.LESS_THAN_1, PLOT_SIZE.ONE_TO_FIVE, PLOT_SIZE.FIVE_TO_TEN, PLOT_SIZE.TEN_TO_FIFTY, PLOT_SIZE.MORE_THAN_FIFTY],
  },
  categoryOfIndustries: {
    type: [String],
    enum: ["green", "orange", "red", "white"],
  },
});

module.exports = mongoose.model("Property", PropertySchema);
