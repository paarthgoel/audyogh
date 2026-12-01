const { Router } = require("express");
const router = Router();
const navbarTabController = require("../controllers/NavbarTabController");
const { verifyToken } = require("../middleware/auth");

router.post("/add", verifyToken, navbarTabController.createNavbarTabs);

router.get("/all", navbarTabController.getAllNavbarTabs);

router.get("/:id", navbarTabController.getNavbarTabById);

router.put("/:id/update", verifyToken, navbarTabController.updateNavbarTab);

router.delete("/:id/delete", verifyToken, navbarTabController.deleteNavbarTab);

router.post(
  "/:id/category/add",
  verifyToken,
  navbarTabController.addCategoryToNavbarTab
);

router.delete(
  "/:id/category/:categoryId/delete",
  verifyToken,
  navbarTabController.deleteCategoryFromNavbarTab
);

module.exports = router;
