const ServicesModel = require("../models/ServicesModel");
const Property = require("../models/PropertyModel");
const User = require("../models/UserModel");
const Amenity = require("../models/AmenitiesModel");

exports.getDashboadData = async (req, res) => {
  try {
    // const data = await DashboardService.getDashboardData();
    const servicesCount = await ServicesModel.countDocuments();
    const propertyCount = await Property.countDocuments();
    const adminCount = await User.countDocuments({ role: "admin" });
    const agentCount = await User.countDocuments({ role: "agent" });
    const amenitiesCount = await Amenity.countDocuments();

    const data = {
      "Services Count": servicesCount,
      "Property Count": propertyCount,
      "Admin Count": adminCount,
      "Agent Count": agentCount,
      "Amenities Count": amenitiesCount,
    };

    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
