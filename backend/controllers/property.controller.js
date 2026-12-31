import mongoose from "mongoose";
import Property from "../models/property.model.js";
import Inquiry from "../models/inquiry.model.js";
import cloudinary, { uploadToCloudinary } from "../utils/cloudinary.js";
import jwt from "jsonwebtoken";

const escapeRegex = (str = "") => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const extractCloudinaryPublicId = (imageUrl = "") => {
  try {
    const cleanUrl = imageUrl.split("?")[0];
    const parts = cleanUrl.split("/");
    const uploadIdx = parts.findIndex((p) => p === "upload");
    if (uploadIdx === -1) return null;

    const afterUpload = parts.slice(uploadIdx + 1);
    if (afterUpload[0] && /^v\d+$/.test(afterUpload[0])) {
      afterUpload.shift();
    }
    const last = afterUpload.pop();
    if (!last) return null;
    const filename = last.replace(/\.[^/.]+$/, "");
    return [...afterUpload, filename].filter(Boolean).join("/");
  } catch {
    return null;
  }
};

// ADD PROPERTY
export const addProperty = async (req, res) => {
  try {
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer);
        imageUrls.push(result.secure_url);
      }
    }

    const parsedAmenities = req.body.amenities
      ? Array.isArray(req.body.amenities)
        ? req.body.amenities
        : (() => {
            try {
              const parsed = JSON.parse(req.body.amenities);
              return Array.isArray(parsed) ? parsed : [parsed];
            } catch {
              return req.body.amenities
                .split(",")
                .map((a) => a.trim())
                .filter(Boolean);
            }
          })()
      : [];

    const property = await Property.create({
      title: req.body.title,
      description: req.body.description,
      price: Number(req.body.price),
      city: req.body.city,
      area: req.body.area,
      pincode: req.body.pincode,
      propertyType: req.body.propertyType,
      bhk: req.body.bhk ? String(req.body.bhk) : undefined,
      bathrooms: req.body.bathrooms ? Number(req.body.bathrooms) : undefined,
      areaSize: req.body.areaSize ? Number(req.body.areaSize) : undefined,
      furnishing: req.body.furnishing,
      status: req.body.status,
      securityDeposit:
        req.body.securityDeposit !== undefined && req.body.securityDeposit !== ""
          ? Number(req.body.securityDeposit)
          : undefined,
      maintenance:
        req.body.maintenance !== undefined && req.body.maintenance !== ""
          ? Number(req.body.maintenance)
          : undefined,
      images: imageUrls,
      seller: req.user._id,
      amenities: parsedAmenities,
    });

    res.json({
      success: true,
      property,
    });
  } catch (error) {
    console.error("ADD_PROPERTY_ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error while adding property",
    });
  }
};

// GET MY PROPERTIES
export const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ seller: req.user._id });
    res.json({
      success: true,
      properties,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PROPERTY
export const updateProperty = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    if (property.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const fields = [
      "title",
      "description",
      "price",
      "city",
      "area",
      "pincode",
      "propertyType",
      "bhk",
      "bathrooms",
      "areaSize",
      "furnishing",
      "status",
      "amenities",
      "securityDeposit",
      "maintenance",
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === "amenities") {
          if (Array.isArray(req.body[field])) {
            property[field] = req.body[field];
          } else if (typeof req.body[field] === "string") {
            try {
              const parsed = JSON.parse(req.body[field]);
              property[field] = Array.isArray(parsed) ? parsed : [parsed];
            } catch {
              property[field] = req.body[field]
                .split(",")
                .map((a) => a.trim())
                .filter(Boolean);
            }
          }
        } else if (
          field === "price" ||
          field === "bathrooms" ||
          field === "areaSize" ||
          field === "securityDeposit" ||
          field === "maintenance"
        ) {
          property[field] =
            req.body[field] === "" ? undefined : Number(req.body[field]);
        } else {
          property[field] = req.body[field];
        }
      }
    });

    // Handle existing images sent via FormData (JSON string, array, or single URL)
    if (req.body.existingImages !== undefined) {
      let existing = [];
      if (Array.isArray(req.body.existingImages)) {
        existing = req.body.existingImages;
      } else if (typeof req.body.existingImages === "string") {
        try {
          const parsed = JSON.parse(req.body.existingImages);
          existing = Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
        } catch {
          existing = req.body.existingImages ? [req.body.existingImages] : [];
        }
      }

      const removedImages = (property.images || []).filter(
        (img) => !existing.includes(img)
      );
      for (const imageUrl of removedImages) {
        try {
          const publicId = extractCloudinaryPublicId(imageUrl);
          if (publicId) {
            await cloudinary.uploader.destroy(publicId);
          }
        } catch (cloudErr) {
          console.error("CLOUDINARY_REMOVE_ERROR:", cloudErr);
        }
      }

      property.images = existing;
    }

    // Upload new images if attached
    if (req.files && req.files.length > 0) {
      const newImages = [];
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, "properties");
        newImages.push(result.secure_url);
      }
      property.images = [...(property.images || []), ...newImages];
    }

    await property.save();

    res.json({
      success: true,
      message: "Property updated",
      property,
    });
  } catch (error) {
    console.error("UPDATE_PROPERTY_ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE PROPERTY
export const deleteProperty = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    if (property.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    for (const imageUrl of property.images || []) {
      try {
        const publicId = extractCloudinaryPublicId(imageUrl);
        if (publicId) {
          await cloudinary.uploader.destroy(publicId);
        }
      } catch (cloudErr) {
        console.error("CLOUDINARY_DELETE_ERROR:", cloudErr);
      }
    }

    await property.deleteOne();

    res.json({
      success: true,
      message: "Property deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PROPERTY STATUS
export const updatePropertyStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    if (property.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    property.status = req.body.status;
    await property.save();

    res.json({
      success: true,
      message: "Property status updated",
      property,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL PROPERTIES
export const getAllProperties = async (req, res) => {
  try {
    const {
      city,
      area,
      pincode,
      propertyType,
      bhk,
      furnishing,
      status,
      minPrice,
      maxPrice,
      amenities,
      sort,
      seller,
    } = req.query;

    const query = {
      status: { $in: ["sale", "rent"] },
    };

    if (seller) query.seller = seller;
    if (city) query.city = new RegExp(escapeRegex(city.trim()), "i");
    if (area) query.area = new RegExp(escapeRegex(area.trim()), "i");
    if (pincode) query.pincode = pincode;

    if (propertyType) {
      query.propertyType = { $in: propertyType.toLowerCase().split(",") };
    }
    if (bhk) {
      if (bhk === "5+") {
        query.bhk = { $gte: "5" };
      } else {
        query.bhk = bhk;
      }
    }
    if (furnishing) {
      const furnishingArray = furnishing.split(",");
      query.furnishing = {
        $in: furnishingArray.map(
          (f) => new RegExp(`^${escapeRegex(f.trim())}$`, "i")
        ),
      };
    }
    if (status) query.status = status;

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice && !isNaN(minPrice)) query.price.$gte = Number(minPrice);
      if (maxPrice && !isNaN(maxPrice)) query.price.$lte = Number(maxPrice);
      if (Object.keys(query.price).length === 0) delete query.price;
    }

    if (amenities) {
      query.amenities = {
        $in: amenities.split(",").map((a) => a.trim()),
      };
    }

    let sortOption = { createdAt: -1 };
    if (sort === "priceLow") sortOption = { price: 1 };
    if (sort === "priceHigh") sortOption = { price: -1 };
    if (sort === "latest") sortOption = { createdAt: -1 };

    const properties = await Property.find(query)
      .populate("seller", "name phone profilePic")
      .sort(sortOption);

    res.json({
      success: true,
      count: properties.length,
      properties,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error while fetching properties",
      error: error.message,
    });
  }
};

// GET PROPERTY DETAILS
export const getPropertyDetails = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    const property = await Property.findById(req.params.id).populate(
      "seller",
      "name phone profilePic email"
    );

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    let visitorId = req.ip;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer")) {
      try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        visitorId = decoded.id;
      } catch {
        // ignore invalid token for view counting
      }
    }

    const isSellerChecking = property.seller?._id
      ? visitorId === property.seller._id.toString()
      : false;

    const hasViewed = Array.isArray(property.viewedBy)
      ? property.viewedBy.includes(visitorId)
      : false;

    if (!isSellerChecking && !hasViewed) {
      property.views = (property.views || 0) + 1;
      if (!Array.isArray(property.viewedBy)) property.viewedBy = [];
      property.viewedBy.push(visitorId);
      await property.save();
    }

    const cityRegex = new RegExp(
      `^${escapeRegex((property.city || "").trim())}$`,
      "i"
    );
    const selectFields =
      "title price images city area propertyType bhk areaSize status";

    // 1. Strict match: same city, type, and status
    let similarProperties = await Property.find({
      _id: { $ne: property._id },
      city: cityRegex,
      propertyType: property.propertyType,
      status: property.status,
    })
      .limit(4)
      .select(selectFields);

    // 2. Fallback: same city, any active status (sale/rent)
    if (similarProperties.length === 0) {
      similarProperties = await Property.find({
        _id: { $ne: property._id },
        city: cityRegex,
        status: { $in: ["sale", "rent"] },
      })
        .limit(4)
        .select(selectFields);
    }

    res.json({
      success: true,
      property,
      similarProperties,
    });
  } catch (error) {
    console.error("GET_PROPERTY_ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// SELLER DASHBOARD
export const getSellerDashboard = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const totalProperties = await Property.countDocuments({
      seller: sellerId,
    });

    const activeListings = await Property.countDocuments({
      seller: sellerId,
      status: { $in: ["sale", "rent"] },
    });

    const soldProperties = await Property.countDocuments({
      seller: sellerId,
      status: "sold",
    });

    const totalEnquires = await Inquiry.countDocuments({
      seller: sellerId,
    });

    const viewsData = await Property.aggregate([
      { $match: { seller: sellerId } },
      {
        $group: {
          _id: null,
          totalViews: { $sum: "$views" },
        },
      },
    ]);

    const totalViews = viewsData.length > 0 ? viewsData[0].totalViews : 0;

    res.json({
      success: true,
      stats: {
        totalProperties,
        activeListings,
        soldProperties,
        totalEnquires,
        totalViews,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET PROPERTY COUNT BY TYPE
export const getPropertyCounts = async (req, res) => {
  try {
    const counts = await Property.aggregate([
      { $match: { status: { $in: ["sale", "rent"] } } },
      {
        $group: {
          _id: "$propertyType",
          count: { $sum: 1 },
        },
      },
    ]);

    const formattedCounts = counts.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    res.json({
      success: true,
      counts: formattedCounts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};