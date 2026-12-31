import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import {
    getMe,
    updateProfile,
    getUserProfile
} from "../controllers/user.controller.js";
import upload from "../middlewares/upload.middleware.js";

const userRouter = express.Router();

// Define your user-related routes here
userRouter.get("/profile", protect, getMe);
userRouter.put("/profile", protect, upload.single("profilePic"), updateProfile);
userRouter.get("/public/:id", getUserProfile);

export default userRouter;