import express from "express";
import { authorize, protect } from "../middlewares/auth.middleware.js";
import {
  getAllUsers,
  blockUser,
  unblockUser,
  deleteUser,
  getAllProperties,
  deleteProperty,
  getDashboardStats,
  getAllInquiries,
  getPendingSellers,
  approveSeller,
  getSystemLogs,
  exportDbBackup,
  getSettings,
  updateSettings,
} from "../controllers/admin.controller.js";

const adminRouter = express.Router();

adminRouter.use(protect, authorize("admin"));

adminRouter.get("/users", getAllUsers);
adminRouter.patch("/users/:id/block", blockUser);
adminRouter.patch("/users/:id/unblock", unblockUser);
adminRouter.delete("/users/:id", deleteUser);

adminRouter.get("/properties", getAllProperties);
adminRouter.delete("/properties/:id", deleteProperty);

adminRouter.get("/inquiries", getAllInquiries);
adminRouter.get("/stats", getDashboardStats);

adminRouter.get("/pending-sellers", getPendingSellers);
adminRouter.patch("/approve-seller/:id", approveSeller);

// Admin Tools routes
adminRouter.get("/logs", getSystemLogs);
adminRouter.post("/backup", exportDbBackup);
adminRouter.get("/settings", getSettings);
adminRouter.patch("/settings", updateSettings);

export default adminRouter;