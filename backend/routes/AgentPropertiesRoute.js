const { Router } = require("express");
const {
  createAgentProperties,
} = require("../controllers/AgentPropertiesController");

const router = Router();

router.post("/add", createAgentProperties);

module.exports = router;
