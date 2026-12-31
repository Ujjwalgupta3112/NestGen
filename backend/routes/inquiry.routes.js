import express from "express";
import { protect, authorize } from "../middlewares/auth.middleware.js";
import { sendInquiry, getInquiries, markAsRead } from "../controllers/inquiry.controller.js";

const inquiryRouter = express.Router();

inquiryRouter.post("/", protect, authorize("buyer"), sendInquiry);
inquiryRouter.get("/seller", protect, authorize("seller"), getInquiries);
inquiryRouter.patch("/:id/read", protect, markAsRead);

export default inquiryRouter;   