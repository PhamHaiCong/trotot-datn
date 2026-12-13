const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const maintenanceController = require("../controllers/maintenanceController");

// @GET /api/maintenance (khách xem của khách, chủ xem của chủ)
router.get("/", protect, maintenanceController.getMaintenanceList);

// @POST /api/maintenance (khách và chủ đều có thể tạo)
router.post("/", protect, maintenanceController.createMaintenance);

// @PUT /api/maintenance/:id
router.put("/:id", protect, maintenanceController.updateMaintenance);

// @DELETE /api/maintenance/:id
router.delete("/:id", protect, maintenanceController.deleteMaintenance);

module.exports = router;
