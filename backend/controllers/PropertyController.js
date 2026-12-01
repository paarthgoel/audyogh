// controllers/propertyController.js

const Property = require("../models/PropertyModel");
const Amenity = require("../models/AmenitiesModel");
const { validateProperty } = require("../utils/validation");
const {
  FilterEnum,
  FilterNumericEnums,
  FilterEnumToNumeric,
  DistanceFilters,
} = require("../utils/ModelsEnum");

// Create a new property
exports.createProperty = async (req, res) => {
  try {
    const { isValid, errors } = validateProperty(req.body);
    if (!isValid) {
      return res.status(400).json({ errors });
    }

    const user = req.user;

    console.log("the user is ", user);

    const {
      title,
      slug,
      description,
      price,
      address,
      lat,
      lng,
      city,
      state,
      country,
      postalCode,
      contactName,
      contactPhone,
      contactEmail,
      details,
      mainImage,
      images,
      isBestSeller,
      category,
      subCategory,
      parkType,
      logo,
      brochure,
      incentives,
      greenRating,
      nearestHighway,
      nearestHighwayDistance,
      nearestAirport,
      nearestAirportDistance,
      nearestRailway,
      nearestRailwayDistance,
      nearestSeaPort,
      nearestSeaPortDistance,
      nearestCity,
      nearestCityDistance,
      parkArea,
      parkOwnership,
      parkAreaUnit,
      plotSize,
      amenities,
      categoryOfIndustries,
    } = req.body;

    const { ...rest } = details;
    // Check if all provided amenities exist
    const amenityRecords = await Amenity.find({ _id: { $in: amenities } });
    if (amenityRecords.length !== amenities.length) {
      return res
        .status(400)
        .json({ error: "One or more amenities do not exist" });
    }

    const isReadyCheck = user?.role === "admin" ? true : false;
    const property = new Property({
      agent_id: user?.id,
      title,
      slug,
      description,
      price,
      address,
      lat,
      lng,
      city,
      state,
      country,
      postalCode,
      contactName,
      contactPhone,
      contactEmail,
      details: rest,
      amenities,
      mainImage,
      images,
      isBestSeller,
      isReadyToPublish: isReadyCheck,
      category,
      subCategory,
      parkType,
      logo,
      brochure,
      incentives,
      greenRating,
      nearestHighway,
      nearestHighwayDistance,
      nearestAirport,
      nearestAirportDistance,
      nearestRailway,
      nearestRailwayDistance,
      nearestSeaPort,
      nearestSeaPortDistance,
      nearestCity,
      nearestCityDistance,
      parkArea,
      parkOwnership,
      parkAreaUnit,
      plotSize,
      categoryOfIndustries,
    });

    await property.save();
    res
      .status(201)
      .json({ message: "Property created successfully", property });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error creating property", details: error.message });
  }
};

// Get all properties
exports.getAllProperties = async (req, res) => {
  try {

    const { page = 1, limit = 12, ...filterQueries } = req.query;
    const queryParams = { isReadyToPublish: true };


    for (const key in filterQueries) {
      if (Object.values(FilterEnum).includes(key)) {
        queryParams["details.otherDetails." + key] = { $in: filterQueries[key] };
      } else if (Object.values(DistanceFilters).includes(key)) {
        queryParams[key] = {
          $gte: Number(filterQueries[key][0]),
          $lte: Number(filterQueries[key][1]),
        };
      } else if (key === "location") {
        // this can be city, country or state
        queryParams.$or = [
          { city: { $in: filterQueries[key] } },
          { country: { $in: filterQueries[key] } },
          { state: { $in: filterQueries[key] } },
        ];
      } else if (key === "title") {
        queryParams["title"] = filterQueries[key][0];
      } else if (key === "parkType") {
        queryParams["parkType"] = { $in: filterQueries[key] };
      } else {
        queryParams[key] = filterQueries[key];
      }
    } 
    const skip = (page - 1) * limit;

    const properties = await Property.find(queryParams)
      .populate("amenities")
      .sort({ postedDate: -1 })
      .skip(skip)
      .limit(limit);

    // Count total matching documents for metadata
    const totalCount = await Property.countDocuments(queryParams);

    res.status(200).json({
      properties,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
      totalCount,
    });
  } catch (error) {
    res.status(500).json({
      error: "Error fetching properties",
      details: error.message,
    });
  }
};


exports.getEntirePropertyData = async (req, res) => {
  try {
    let queryParam = {};
    const { page = 1, limit = 12, ...filterQueries } = req.query;
    const skip = (page - 1) * limit;


    if (req.user.role === "agent") {
      queryParam["agent_id"] = req.user.id;
    }

    const properties = await Property.find(queryParam)
      .populate("amenities")
      .sort({ postedDate: -1 })
      .skip(skip)
      .limit(limit);
    
    const totalCount = await Property.countDocuments(queryParam);


    return res.status(200).json({
      properties,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
      totalCount,
    });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error fetching properties", details: error.message });
  }
};

exports.getPropertyBySlug = async (req, res) => {
  try {
    const property = await Property.findOne({ slug: req.params.slug }).populate(
      "amenities"
    );
    if (!property) return res.status(404).json({ error: "Property not found" });
    res.status(200).json(property);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error fetching property", details: error.message });
  }
};

// Get a single property by ID
exports.getPropertyById = async (req, res) => {
  try {
    const { isValid, errors } = validateProperty(req.body);
    if (!isValid) {
      return res.status(400).json({ errors });
    }
    const property = await Property.findOne({ slug: req.params.slug }).populate(
      "amenities"
    );
    if (!property) return res.status(404).json({ error: "Property not found" });
    res.status(200).json(property);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error fetching property", details: error.message });
  }
};

// Update a property
exports.updateProperty = async (req, res) => {
  try {
    const { isValid, errors } = validateProperty(req.body);
    if (!isValid) {
      return res.status(400).json({ errors });
    }
    const user = req.user;
    const {
      id,
      title,
      slug,
      description,
      price,
      address,
      lat,
      lng,
      city,
      state,
      country,
      postalCode,
      contactName,
      contactPhone,
      contactEmail,
      details,
      mainImage,
      images,
      amenities,
      isBestSeller,
      category,
      subCategory,
      isReadyToPublish = user?.role === "admin",
      parkType,
      logo,
      brochure,
      incentives,
      greenRating,
      nearestHighway,
      nearestHighwayDistance,
      nearestAirport,
      nearestAirportDistance,
      nearestRailway,
      nearestRailwayDistance,
      nearestSeaPort,
      nearestSeaPortDistance,
      nearestCity,
      nearestCityDistance,
      parkArea,
      parkAreaUnit,
      parkOwnership,
      plotSize,
      categoryOfIndustries,
    } = req.body;

    const { ...rest } = details;
    // Check if all provided amenities exist
    const amenityRecords = await Amenity.find({ _id: { $in: amenities } });
    if (amenityRecords.length !== amenities.length) {
      return res
        .status(400)
        .json({ error: "One or more amenities do not exist" });
    }

    console.log();

    const property = await Property.findByIdAndUpdate(
      id,
      {
        agent_id: user?.id,
        title,
        slug,
        description,
        price,
        address,
        lat,
        lng,
        city,
        state,
        country,
        postalCode,
        contactName,
        contactPhone,
        contactEmail,
        details: rest,
        amenities,
        mainImage,
        images,
        isReadyToPublish,
        isBestSeller,
        category,
        subCategory,
        parkType,
        logo,
        brochure,
        incentives,
        greenRating,
        nearestHighway,
        nearestHighwayDistance,
        nearestAirport,
        nearestAirportDistance,
        nearestRailway,
        nearestRailwayDistance,
        nearestSeaPort,
        nearestSeaPortDistance,
        nearestCity,
        nearestCityDistance,
        parkArea,
        parkAreaUnit,
        parkOwnership,
        plotSize,
        categoryOfIndustries,
      },
      { new: true }
    );

    if (!property) return res.status(404).json({ error: "Property not found" });
    res
      .status(200)
      .json({ message: "Property updated successfully", property });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error updating property", details: error.message });
  }
};

exports.updatePropertyStatus = async (req, res) => {
  try {
    const { id, status } = req.body;
    const property = await Property.findByIdAndUpdate(
      id,
      { isReadyToPublish: status },
      { new: true }
    );
    if (!property) return res.status(404).json({ error: "Property not found" });
    res
      .status(200)
      .json({ message: "Property updated successfully", property });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error updating property", details: error.message });
  }
};

// Delete a property
exports.deleteProperty = async (req, res) => {
  try {
    const property = await Property.findByIdAndDelete(req.params.id);
    if (!property) return res.status(404).json({ error: "Property not found" });
    res.status(200).json({ message: "Property deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error deleting property", details: error.message });
  }
};

exports.getNonPublishedProperties = async (req, res) => {
  try {
    const properties = await Property.find({ isReadyToPublish: false });
    res.status(200).json(properties);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error fetching properties", details: error.message });
  }
};

exports.publishProperty = async (req, res) => {
  try {
    const { id } = req.body;
    const property = await Property.findByIdAndUpdate(
      id,
      { isReadyToPublish: true },
      { new: true }
    );
    if (!property) return res.status(404).json({ error: "Property not found" });
    res
      .status(200)
      .json({ message: "Property published successfully", property });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error publishing property", details: error.message });
  }
};

exports.searchProperty = async (req, res) => {
  try {
    const { cityCountry, title, limit = 5 } = req.body;

    const searchCriteria = { isReadyToPublish: true };

    if (cityCountry) {
      searchCriteria.$or = [
        { city: { $regex: `^${cityCountry}`, $options: "i" } },
        { country: { $regex: `^${cityCountry}`, $options: "i" } },
      ];
    }
    if (title) {
      searchCriteria.$or = [
        { title: { $regex: `^${title}`, $options: "i" } },
        // park type array
        { parkType: { $regex: `^${title}`, $options: "i" } },
      ];
    }

    const results = await Property.find(searchCriteria)
      .select("title city country")
      .limit(limit);

    res.status(200).json({ message: "Properties found", results });
  } catch (error) {
    res.status(500).json({
      error: "Error searching properties",
      details: error.message,
    });
  }
};
