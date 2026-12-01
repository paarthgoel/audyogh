const ServiceCategory = require('../models/ServiceCategoryModel.js');
const Service = require('../models/ServicesModel.js');

// Create a new service category
exports.createServiceCategory = async (req, res) => {
  const { title, description, slug, mainImage, icon, isPrimary = false } = req.body;

  try {
    const serviceCategory = new ServiceCategory({
      title,
      description,
      slug,
      mainImage,
      icon,
      isPrimary,
    });

    const savedServiceCategory = await serviceCategory.save();
    res
      .status(201)
      .json({ message: 'Service category created successfully', serviceCategory: savedServiceCategory });
  } catch (error) {
    res
      .status(500)
      .json({ error: 'Error creating service category', details: error.message });
  }
};

// Get all service categories with services populated as sub-documents
exports.getAllServiceCategories = async (req, res) => {
  try {
    const serviceCategories = await ServiceCategory.find().populate({path: 'services', options: { limit: 10 }});
    const populatedCategories = await ServiceCategory.populate(serviceCategories, { path: 'services' });

    res.status(200).json({ serviceCategories: populatedCategories });
  } catch (error) {
    res.status(500).json({ error: 'An error occurred.', details: error.message });
  }
};


// Get a service category by slug
exports.getServiceCategoryBySlug = async (req, res) => {
  const { slug } = req.params;

  try {
    const serviceCategory = await ServiceCategory.findOne({ slug }).populate('services');
    if (!serviceCategory) {
      return res.status(404).json({ error: 'Service category not found' });
    }

    res.status(200).json({ serviceCategory });
  } catch (error) {
    res.status(500).json({ error: 'An error occurred.', details: error.message });
  }
};

// Update a service category by ID
exports.updateServiceCategory = async (req, res) => {
  const { id } = req.params;
  const { title, description, slug, mainImage, isPrimary, icon } = req.body;

  try {
    const serviceCategory = await ServiceCategory.findByIdAndUpdate(
      id,
      { title, description, slug, mainImage, isPrimary, icon },
      { new: true }
    );

    if (!serviceCategory) {
      return res.status(404).json({ error: 'Service category not found' });
    }

    res.status(200).json({ message: 'Service category updated successfully', serviceCategory });
  } catch (error) {
    res.status(500).json({ error: 'An error occurred.', details: error.message });
  }
};

// Delete a service category by ID
exports.deleteServiceCategory = async (req, res) => {
  const { id } = req.params;

  try {
    const serviceCategory = await ServiceCategory.findByIdAndDelete(id);
    if (!serviceCategory) {
      return res.status(404).json({ error: 'Service category not found' });
    }

    // Delete all services under this category
    await Service.deleteMany({ serviceCategory: id });

    res.status(200).json({ message: 'Service category deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'An error occurred.', details: error.message });
  }
};

