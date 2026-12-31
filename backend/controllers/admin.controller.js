import User from "../models/user.model.js";
import Property from "../models/property.model.js";
import Inquiry from "../models/inquiry.model.js";
import AuditLog from "../models/auditLog.model.js";
import Setting from "../models/setting.model.js";

// helper to safely record admin actions without breaking main request
const logAdminAction = async (req, action, targetType, targetId, details = "") => {
  try {
    await AuditLog.create({
      action,
      actor: req.user?._id || null,
      targetType,
      targetId: targetId ? String(targetId) : null,
      details,
    });
  } catch (err) {
    console.error("Audit log error:", err.message);
  }
};

// send transactional email via Brevo HTTP API
const sendBrevoMaintenanceEndEmail = async ({ to, siteName }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail =
    process.env.BREVO_SENDER_EMAIL ||
    process.env.EMAIL_USER ||
    process.env.EMAIL_FROM;
  const senderName = process.env.BREVO_SENDER_NAME || siteName || "NestGen";
  const appUrl = process.env.FRONTEND_URL || "http://localhost:5173";

  if (!apiKey || !senderEmail) {
    throw new Error(
      "Missing BREVO_API_KEY or EMAIL_USER (or BREVO_SENDER_EMAIL) in environment"
    );
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject: `${siteName} is back online!`,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
          <h2 style="color: #0f766e; margin-bottom: 8px;">${siteName} is Live Again</h2>
          <p>Scheduled maintenance has wrapped up and all property listings, search, and account features are back online.</p>
          <p style="margin-top: 16px;">
            <a href="${appUrl}" style="display: inline-block; padding: 10px 18px; background: #0f766e; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600;">
              Return to ${siteName}
            </a>
          </p>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Brevo API error (${response.status}): ${errText}`);
  }
};

// view all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// block / toggle block user
export const blockUser = async (req, res) => {
  try {
    const existing = await User.findById(req.params.id).lean();
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const currentBlocked = Boolean(existing.isBlocked ?? existing.isblocked);
    const nextBlocked = !currentBlocked;

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: { isBlocked: nextBlocked },
        $unset: { isblocked: "" },
      },
      { new: true, runValidators: false }
    ).select("_id isBlocked");

    await logAdminAction(
      req,
      nextBlocked ? "USER_BLOCKED" : "USER_UNBLOCKED",
      "User",
      updatedUser._id,
      `${nextBlocked ? "Blocked" : "Unblocked"} user ${existing.email || existing.name || updatedUser._id}`
    );

    res.json({
      success: true,
      message: updatedUser.isBlocked ? "User blocked" : "User unblocked",
      isBlocked: updatedUser.isBlocked,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Block user error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// explicitly unsuspend / unblock user
export const unblockUser = async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: { isBlocked: false },
        $unset: { isblocked: "" },
      },
      { new: true, runValidators: false }
    ).select("_id isBlocked email name");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await logAdminAction(
      req,
      "USER_UNBLOCKED",
      "User",
      updatedUser._id,
      `Unsuspended user ${updatedUser.email || updatedUser.name || updatedUser._id}`
    );

    res.json({
      success: true,
      message: "User unsuspended successfully",
      isBlocked: false,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Unblock user error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// delete a particular user
export const deleteUser = async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await logAdminAction(
      req,
      "USER_DELETED",
      "User",
      deleted._id,
      `Deleted user ${deleted.email || deleted.name || deleted._id}`
    );

    res.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// view all properties
export const getAllProperties = async (req, res) => {
  try {
    const properties = await Property.find().populate("seller", "name email");
    res.json({
      success: true,
      count: properties.length,
      properties,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// delete a particular property
export const deleteProperty = async (req, res) => {
  try {
    const deleted = await Property.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Property not found" });
    }

    await logAdminAction(
      req,
      "PROPERTY_DELETED",
      "Property",
      deleted._id,
      `Deleted property "${deleted.title || deleted._id}"`
    );

    res.json({
      success: true,
      message: "Property deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// view all inquiries
export const getAllInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find()
      .populate("buyer", "name email")
      .populate("seller", "name email")
      .populate("property", "title price")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: inquiries.length,
      inquiries,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// dashboard analytics
export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProperties = await Property.countDocuments();
    const activeListings = await Property.countDocuments({ status: "sale" });
    const soldProperties = await Property.countDocuments({ status: "sold" });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalProperties,
        activeListings,
        soldProperties,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// to get the pending seller accounts
export const getPendingSellers = async (req, res) => {
  try {
    const pendingSellers = await User.find({
      role: "seller",
      isApproved: false,
    }).select("-password");

    res.json({
      success: true,
      count: pendingSellers.length,
      pendingSellers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// approve the seller account
export const approveSeller = async (req, res) => {
  try {
    const seller = await User.findById(req.params.id);
    if (!seller || seller.role !== "seller") {
      return res
        .status(404)
        .json({ message: "Seller not found", success: false });
    }
    seller.isApproved = true;
    await seller.save();

    await logAdminAction(
      req,
      "SELLER_APPROVED",
      "User",
      seller._id,
      `Approved seller ${seller.email || seller.name || seller._id}`
    );

    res.json({
      success: true,
      message: "Seller approved successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET /api/admin/logs
export const getSystemLogs = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const logs = await AuditLog.find()
      .populate("actor", "name email")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    res.json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/admin/backup
export const exportDbBackup = async (req, res) => {
  try {
    const [users, properties, inquiries, settings, auditLogs] =
      await Promise.all([
        User.find()
          .select("-password -verificationToken -resetPasswordToken")
          .lean(),
        Property.find().lean(),
        Inquiry.find().lean(),
        Setting.find().lean(),
        AuditLog.find().sort({ createdAt: -1 }).limit(500).lean(),
      ]);

    const backupPayload = {
      app: "NestGen",
      exportedAt: new Date().toISOString(),
      exportedBy: req.user?._id || null,
      counts: {
        users: users.length,
        properties: properties.length,
        inquiries: inquiries.length,
        settings: settings.length,
        auditLogs: auditLogs.length,
      },
      collections: {
        users,
        properties,
        inquiries,
        settings,
        auditLogs,
      },
    };

    await logAdminAction(
      req,
      "DB_BACKUP_EXPORTED",
      "System",
      null,
      `Exported JSON backup (${users.length} users, ${properties.length} properties, ${inquiries.length} inquiries)`
    );

    const filename = `nestgen-backup-${new Date().toISOString().slice(0, 10)}.json`;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    return res.status(200).send(JSON.stringify(backupPayload, null, 2));
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/settings
export const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne({ key: "global" }).lean();
    if (!settings) {
      settings = await Setting.create({ key: "global" });
    }
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/admin/settings
export const updateSettings = async (req, res) => {
  try {
    const allowedFields = [
      "siteName",
      "allowRegistrations",
      "maintenanceMode",
      "autoApproveSellers",
      "maxListingsPerSeller",
    ];

    const previous = await Setting.findOne({ key: "global" }).lean();
    const wasMaintenance = Boolean(previous?.maintenanceMode);
    const subscribers = Array.isArray(previous?.notifySubscribers)
      ? previous.notifySubscribers
      : [];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const settings = await Setting.findOneAndUpdate(
      { key: "global" },
      { $set: updates, $setOnInsert: { key: "global" } },
      { new: true, upsert: true, runValidators: true }
    );

    let notifiedCount = 0;

    if (
      wasMaintenance &&
      settings.maintenanceMode === false &&
      subscribers.length > 0
    ) {
      const siteName = settings.siteName || "NestGen";
      const results = await Promise.allSettled(
        subscribers.map((to) =>
          sendBrevoMaintenanceEndEmail({ to, siteName })
        )
      );

      notifiedCount = results.filter((r) => r.status === "fulfilled").length;
      const failed = results.filter((r) => r.status === "rejected");
      if (failed.length > 0) {
        console.error(
          "Maintenance notification failures:",
          failed.map((f) => f.reason?.message || f.reason)
        );
      }

      // Reset subscriber list after attempting launch alerts
      await Setting.updateOne(
        { key: "global" },
        { $set: { notifySubscribers: [] } }
      );
      settings.notifySubscribers = [];
    }

    await logAdminAction(
      req,
      "SETTINGS_UPDATED",
      "Setting",
      settings._id,
      `Updated: ${Object.keys(updates).join(", ") || "no changes"}${
        notifiedCount > 0 ? ` | Notified ${notifiedCount} subscribers` : ""
      }`
    );

    res.json({
      success: true,
      message:
        notifiedCount > 0
          ? `Settings saved and ${notifiedCount} subscriber alert(s) sent`
          : "Settings saved successfully",
      notifiedCount,
      settings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};