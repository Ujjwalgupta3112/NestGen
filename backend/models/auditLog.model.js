import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true }, // e.g., USER_BLOCKED, SELLER_APPROVED, DB_BACKUP
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    targetType: { type: String, default: "System" }, // User, Property, System, Setting
    targetId: { type: String, default: null },
    details: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("AuditLog", auditLogSchema);