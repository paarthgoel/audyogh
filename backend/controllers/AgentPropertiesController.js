const { default: AgentProperties } = require("../models/AgentPropertiesModel");

exports.createAgentProperties = async (req, res) => {
  try {
    // const property = await AgentProperties.create(req.body);

    res.status(201).json({
      success: true,
      data: req.body,
    });
  } catch (error) {
    res.status(400).json({ error: error.message, details: error.message });
  }
};
