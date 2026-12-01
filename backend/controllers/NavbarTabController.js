const Tab = require("../models/NavbarTabModel");

/**
 * Create a new tab
 */
const createNavbarTabs = async (req, res) => {
  try {
    const { name, categories } = req.body;

    const newTab = new Tab({
      name,
      categories: categories ? categories.map((cat) => ({ name: cat })) : [],
    });

    await newTab.save();
    res.status(201).json({ message: "Tab created successfully", tab: newTab });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error creating navbar tab", details: error.message });
  }
};

/**
 * Get all tabs
 */
const getAllNavbarTabs = async (req, res) => {
  try {
    const tabs = await Tab.find();
    res.status(200).json(tabs);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error fetching navbar tabs", details: error.message });
  }
};

/**
 * Get a single tab by ID
 */
const getNavbarTabById = async (req, res) => {
  try {
    const { id } = req.params;
    const tab = await Tab.findById(id);

    if (!tab) {
      return res.status(404).json({ error: "Tab not found" });
    }

    res.status(200).json(tab);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error fetching navbar tab", details: error.message });
  }
};

/**
 * Update a tab
 */
const updateNavbarTab = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, categories } = req.body;

    const updatedTab = await Tab.findByIdAndUpdate(
      id,
      {
        name,
        categories: categories
          ? categories.map((cat) => ({ name: cat }))
          : undefined,
      },
      { new: true, runValidators: true } // Return updated document and validate fields
    );

    if (!updatedTab) {
      return res.status(404).json({ error: "Tab not found" });
    }

    res
      .status(200)
      .json({ message: "Tab updated successfully", tab: updatedTab });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error updating navbar tab", details: error.message });
  }
};

/**
 * Delete a tab
 */
const deleteNavbarTab = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedTab = await Tab.findByIdAndDelete(id);

    if (!deletedTab) {
      return res.status(404).json({ error: "Tab not found" });
    }

    res.status(200).json({ message: "Tab deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error deleting navbar tab", details: error.message });
  }
};

/**
 * Add a category to a specific tab
 */
const addCategoryToNavbarTab = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const tab = await Tab.findById(id);

    if (!tab) {
      return res.status(404).json({ error: "Tab not found" });
    }

    tab.categories.push({ name });
    await tab.save();

    res.status(200).json({ message: "Category added successfully", tab });
  } catch (error) {
    res.status(500).json({
      error: "Error adding category to navbar tab",
      details: error.message,
    });
  }
};

/**
 * Remove a category from a tab
 */
const deleteCategoryFromNavbarTab = async (req, res) => {
  try {
    const { id, categoryId } = req.params;

    const tab = await Tab.findById(id);

    if (!tab) {
      return res.status(404).json({ error: "Tab not found" });
    }

    const categoryIndex = tab.categories.findIndex(
      (cat) => cat.id === categoryId
    );

    if (categoryIndex === -1) {
      return res.status(404).json({ error: "Category not found" });
    }

    tab.categories.splice(categoryIndex, 1);
    await tab.save();

    res.status(200).json({ message: "Category deleted successfully", tab });
  } catch (error) {
    res.status(500).json({
      error: "Error deleting category from navbar tab",
      details: error.message,
    });
  }
};

module.exports = {
  createNavbarTabs,
  getAllNavbarTabs,
  getNavbarTabById,
  updateNavbarTab,
  deleteNavbarTab,
  addCategoryToNavbarTab,
  deleteCategoryFromNavbarTab,
};
