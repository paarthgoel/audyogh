// controllers/serviceController.js

const Service = require("../models/ServicesModel");
const { validateService } = require("../utils/validation");
const ServiceCategory = require("../models/ServiceCategoryModel");

// Create a new service
exports.createService = async (req, res) => {
  const user = req.user;
  const {
    title,
    details = {},
    description,
    slug,
    mainImage,
    city,
    state,
    country,
    serviceCategory,
  } = req.body;

  // Validate input data

  try {
    const service = new Service({
      title,
      details,
      slug,
      mainImage,
      description,
      city,
      state,
      country,
      serviceCategory,
    });

    // Validate the service category
    const category = await ServiceCategory.findById(serviceCategory);
    if (!category) {
      return res.status(400).json({ error: "Invalid service category" });
    }

    // Save the new service
    const savedService = await service.save();
    category.services.push(savedService._id);
    await category.save();
    return res
      .status(201)
      .json({ message: "Service created successfully", service: savedService });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error creating service", details: error.message });
  }
};

// Get a service by ID
exports.getServiceBySlug = async (req, res) => {
  const { slug } = req.params;

  try {
    const service = await Service.findOne({ slug }).populate("serviceCategory");
    if (!service) {
      return res.status(404).json({ error: "Service not found" });
    }
    res.json(service);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error fetching service", details: error.message });
  }
};

// Get all services
exports.getAllServices = async (req, res) => {
  try {
    const query = { };
    for (const key in req.query) {
      query[key] = { $in: req.query[key] };
    }

    console.log("the final query is", query);
    const services = await Service.find(query).populate("serviceCategory");
    res.json(services);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error fetching services", details: error.message });
  }
};

// Update a service
exports.updateService = async (req, res) => {
  const {
    id,
    title,
    description,
    details,
    slug,
    mainImage,
    city,
    state,
    country,
    serviceCategory,
  } = req.body;

  // validate service category
  const category = await ServiceCategory.findById(serviceCategory);

  if (!category) {
    return res.status(400).json({ error: "Invalid service category" });
  }

  try {
    const updatedService = await Service.findByIdAndUpdate(
      id,
      {
        title,
        details,
        description,
        slug,
        mainImage,
        city,
        state,
        country,
        serviceCategory,
      },
      { new: true }
    );
    if (!updatedService) {
      return res.status(404).json({ error: "Service not found" });
    }
    res.json({
      message: "Service updated successfully",
      service: updatedService,
    });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error updating service", details: error.message });
  }
};

// Delete a service
exports.deleteService = async (req, res) => {
  const { id } = req.params;

  try {
    const deletedService = await Service.findByIdAndDelete(id);
    if (!deletedService) {
      return res.status(404).json({ error: "Service not found" });
    }
    res.json({ message: "Service deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error deleting service", details: error.message });
  }
};
