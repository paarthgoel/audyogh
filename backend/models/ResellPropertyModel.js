// models/Property.js
const mongoose = require("mongoose");
const ResellPropertySchema = new mongoose.Schema({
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
  industrialPark: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Property",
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
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  description: {
    type: String,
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
  details: {
    type: Map,
  },
  postedDate: {
    type: Date,
    default: Date.now,
  },
  amenities: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "Amenity",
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
  price: {
    type: Number,
  },
  plotArea: {
    type: Number,
  },
  plotAreaUnit: {
    type: String,
    enum: ["sqft", "sqm", "sqyd", "acres", "marla", "kanal", "bigha"],
  },
  propertyFacing: {
    type: String,
    enum: ["north", "south", "east", "west", "north-east", "north-west", "south-east", "south-west"],
  },
  propertyType: {
    type: String,
    enum: ["residential", "commercial", "industrial", "agricultural"],
  },
  widthOfFacingRoad: {
    type: Number,
  },
  widthOfFacingRoadUnit: {
    type: String,
    enum: ["feet", "meters"],
  },
  propertyPostedBy: {
    type: String,
    enum: ["owner", "builder", "agent"],
  },
  propertyOwnership: {
    type: String,
    enum: ["freehold", "leasehold", "powerOfAttorney"],
  },
  loanAvailable: {
    type: Boolean,
  },
  isApproved: {
    type: Boolean,
    default: false,
  },
});

module.exports = mongoose.model("ResellProperty", ResellPropertySchema);
