// import PropertyFilterOption from "../models/PropertyFilterOptionModel";
const PropertyFilterOption = require("../models/PropertyFilterOptionModel");

exports.createPropertyFilterOption = async (req, res) => {
  try {
    const propertyFilterOption = new PropertyFilterOption(req.body);
    await propertyFilterOption.save();
    res.status(201).send(propertyFilterOption);
  } catch (error) {
    res.status(400).send(error);
  }
};

exports.getPropertyFilterOptions = async (req, res) => {
  try {
    const propertyFilterOptions = await PropertyFilterOption.find({});
    res.status(200).send(propertyFilterOptions);
  } catch (error) {
    res.status(500).send(error);
  }
};

exports.getStructuredFitlerOptions = async (req, res) => {
  try {
    const propertyFilterOptions = await PropertyFilterOption.find({});

    let structuredOptions = {};

    propertyFilterOptions.forEach((option) => {
      if (!structuredOptions[option.filter]) {
        structuredOptions[option.filter] = { type: "string", options: [] };
      }
      structuredOptions[option.filter].options.push(option.filterValue);
    });

    res.status(200).send(structuredOptions);
  } catch (error) {}
};

exports.getPropertyFilterOptionById = async (req, res) => {
  try {
    const propertyFilterOption = await PropertyFilterOption.findById(
      req.params.id
    );
    if (!propertyFilterOption) {
      return res.status(404).send();
    }
    res.status(200).send(propertyFilterOption);
  } catch (error) {
    res.status(500).send(error);
  }
};

exports.updatePropertyFilterOption = async (req, res) => {
  try {
    const propertyFilterOption = await PropertyFilterOption.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!propertyFilterOption) {
      return res.status(404).send();
    }
    res.status(200).send(propertyFilterOption);
  } catch (error) {
    res.status(400).send(error);
  }
};

exports.deletePropertyFilterOption = async (req, res) => {
  try {
    const propertyFilterOption = await PropertyFilterOption.findByIdAndDelete(
      req.params.id
    );
    if (!propertyFilterOption) {
      return res.status(404).send();
    }
    res.status(200).send(propertyFilterOption);
  } catch (error) {
    res.status(500).send(error);
  }
};
