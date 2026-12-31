import User from "../models/user.model.js";
// FIXED: Added curly braces! This ensures it perfectly grabs the specifically named function from your utility file.
import { uploadToCloudinary } from "../utils/cloudinary.js";

// get profile
export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        res.status(200).json({ success: true, user });
    } catch (err) {
        res.status(500).json({ 
            success: false,
            message: err.message 
        });
    }
}

// to get public profile of user
export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("name profilePic role createdAt");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.status(200).json({ success: true, user });
    } catch (err) {
        res.status(500).json({ 
            success: false,
            message: err.message 
        });
    }
}

// update profile
export const updateProfile = async (req, res) => {
    try {
        const { name, phone, address, removeProfilePic } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // image handling
        if (req.file) {
            // Upload new profile picture to Cloudinary
            const result = await uploadToCloudinary(req.file.buffer, "profiles");
            user.profilePic = result.secure_url;
        } else if (removeProfilePic === "true") {
            // Remove profile picture if requested
            user.profilePic = null;
        }

        if(name !== undefined) user.name = name;
        if(phone !== undefined) user.phone = phone;
        if(address !== undefined) user.address = address;

        const updatedUser = await user.save();
        res.status(200).json({ success: true, user: updatedUser, message: "Profile updated" });
    } catch (err) {
        res.status(500).json({ 
            success: false,
            message: err.message 
        });
    }   
}