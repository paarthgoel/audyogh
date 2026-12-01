// server.js
const express = require("express");
const cors = require("cors");
const { XMLParser } = require("fast-xml-parser");
const slugify = require("slugify");
const Property = require("./models/PropertyModel"); // Your Property schema
const userController = require("./controllers/UserController");
const propertyController = require("./controllers/PropertyController");
const amenityController = require("./controllers/AmenityController");
const serviceController = require("./controllers/ServicesController");
const schemaController = require("./controllers/SchemaController");
const dashboardController = require("./controllers/DashboardController");

const navbarTabRoutes = require("./routes/NavbarTabRoutes");
const propertyFilterOptionRoutes = require("./routes/PropertyFilterOptionRoutes");
const agentPropertiesRoutes = require("./routes/AgentPropertiesRoute");
const serviceCategoryController = require("./controllers/ServiceCategoryController");
const resellPropertyController = require("./controllers/ResellPropertyController");
const blogController = require("./controllers/BlogController");
const queryController = require("./controllers/QueriesController");

const { verifyToken, isAdmin } = require("./middleware/auth");
const { PORT } = require("./utils/env");
const dotenv = require("dotenv");
const { upload, uploadImageToS3 } = require("./utils/uploadToAws");

dotenv.config();
require("./db/connection");

const app = express();
app.use(express.json());
app.use(cors());

// XML Parser Configuration
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
});

app.get("/test", (req, res) => {
  res.send("Hello World");
}
);

app.get("/api/me", verifyToken, (req, res) => {
  res.status(200).json({ user: req.user });
});

// Routes
// User routes
app.post("/api/user/register", userController.registerUser); // Register User
app.post("/api/user/login", userController.loginUser); // Login User
app.get("/api/user/users", verifyToken, isAdmin, userController.getAllUsers); // Only admins can access
app.delete(
  "/api/user/delete/:id",
  verifyToken,
  isAdmin,
  userController.deleteUser
); // Only admins can access
app.get("/api/analytics", verifyToken,  userController.getAnalytics); // Only admins can access
app.get("/");

// Property routes
app.post("/api/property/add", verifyToken, propertyController.createProperty);
app.put("/api/property/update", verifyToken, propertyController.updateProperty);
app.get("/api/properties", propertyController.getAllProperties);
app.post("/api/properties/searchproperty", propertyController.searchProperty);
app.get("/api/property/:slug", propertyController.getPropertyBySlug);
app.get(
  "/api/property/nonPublished",
  propertyController.getNonPublishedProperties
);
app.get(
  "/api/properties/entire-data",
  verifyToken,
  propertyController.getEntirePropertyData
);
app.put(
  "/api/property/publish",
  verifyToken,
  propertyController.publishProperty
);
app.delete(
  "/api/property/delete/:id",
  verifyToken,
  propertyController.deleteProperty
);

app.post("/api/property/updateStatus", propertyController.updatePropertyStatus);

// Service routes
app.post("/api/service/add", verifyToken, isAdmin, serviceController.createService);
app.post("/api/service-category/add", verifyToken, isAdmin, serviceCategoryController.createServiceCategory);
app.get("/api/service-categories", serviceCategoryController.getAllServiceCategories);
app.get("/api/service-category/:slug", serviceCategoryController.getServiceCategoryBySlug);
app.put("/api/service-category/:id", verifyToken, isAdmin, serviceCategoryController.updateServiceCategory);
app.put("/api/service/update", verifyToken, isAdmin, serviceController.updateService);
app.get("/api/service/:slug", serviceController.getServiceBySlug);
app.get("/api/services", serviceController.getAllServices);
app.delete(
  "/api/service/delete/:id",
  verifyToken,
  isAdmin,
  serviceController.deleteService
);

// Amenity routes
app.post(
  "/api/amenity/add",
  verifyToken,
  isAdmin,
  amenityController.createAmenity
); // Add Amenity
app.get("/api/amenities/all", amenityController.getAllAmenities); // Get all amenities
app.put(
  "/api/amenity/update",
  verifyToken,
  isAdmin,
  amenityController.updateAmenity
); // Update Amenity

// Schema Routes
app.post("/api/schema", verifyToken, schemaController.createSchema); // Add Schema
app.put("/api/schema", verifyToken, schemaController.updateSchema); // Update Schema
app.get("/api/schema", verifyToken, schemaController.getSchema); // Get Schema
app.get("/api/schemas", verifyToken, schemaController.getSchemas); // Get Schema

app.use("/api/tab", navbarTabRoutes);
app.use("/api/filter-options", propertyFilterOptionRoutes);
app.use("/api/agent-properties", agentPropertiesRoutes);

app.get(
  "/api/dashboard/data",
  verifyToken,
  dashboardController.getDashboadData
);

// Resell Property routes
app.post(
  "/api/resell-property/add",
  verifyToken,
  resellPropertyController.createResellProperty
);
app.get(
  "/api/resell-properties",
  resellPropertyController.getAllResellProperties
);
app.get("/api/resell-property/entire-data", verifyToken, resellPropertyController.getResellPropertiesByAgent);
app.put(
  "/api/resell-property/update/:id",
  verifyToken,
  resellPropertyController.updateResellProperty
);
app.delete(
  "/api/resell-property/delete/:id",
  verifyToken,
  resellPropertyController.deleteResellProperty
);
app.get("/api/resell-property/nonPublished", verifyToken, isAdmin, resellPropertyController.getUnapprovedResellProperties);
app.put(
  "/api/resell-property/publish/:id",
  verifyToken,
  isAdmin,
  resellPropertyController.approveResellProperty
);

app.get(
  "/api/resell-property/:slug",
  resellPropertyController.getResellPropertyBySlug
);


// Blog routes
app.post("/api/blog/add", verifyToken, isAdmin, blogController.createBlogPost);
app.get("/api/blogs", blogController.getAllBlogPosts);
app.put("/api/blog/:id", verifyToken, isAdmin, blogController.updateBlogPost);
app.get("/api/blog/:slug", blogController.getBlogPostBySlug);


// Query routes
app.post("/api/query/add", queryController.createQuery);
app.get("/api/queries", verifyToken, isAdmin, queryController.getAllQueries);
app.get("/api/query/:id", verifyToken, isAdmin, queryController.getQueryById);
app.put("/api/query/:id", verifyToken, isAdmin, queryController.updateQueryStatus);
app.delete("/api/query/:id", verifyToken, isAdmin, queryController.deleteQuery);


app.post("/api/upload/s3", verifyToken, upload.array("files", 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded." });
    }

    const urls = await Promise.all(
      req.files.map(async (file) => {
        const url = await uploadImageToS3(file);
        return url;
      })
    );

    res.status(200).json({ urls: urls });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "An error occurred.", error: error.message });
  }

});


// app.post("/api/property/login", propertyController.loginUser);
// app.get(
//   "/api/property/users",
//   verifyToken,
//   isAdmin,
//   propertyController.getAllUsers
// ); // Only admins can access

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

module.exports = app;
