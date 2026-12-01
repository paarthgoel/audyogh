const { Router } = require("express");
const router = Router();

const {
  createPropertyFilterOption,
  getPropertyFilterOptions,
  getPropertyFilterOptionById,
  updatePropertyFilterOption,
  deletePropertyFilterOption,
  getStructuredFitlerOptions,
} = require("../controllers/PropertyFilterOptionController.js");

router.post("/add", createPropertyFilterOption);
router.get("/get-all", getPropertyFilterOptions);
router.get("/get/:id", getPropertyFilterOptionById);
router.put("/update/:id", updatePropertyFilterOption);
router.delete("/delete/:id", deletePropertyFilterOption);
router.get("/get-structure-filters", getStructuredFitlerOptions);

module.exports = router;
