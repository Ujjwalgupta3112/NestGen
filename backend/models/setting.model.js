import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "global" },
    siteName: { type: String, default: "NestGen" },
    allowRegistrations: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    autoApproveSellers: { type: Boolean, default: false },
    maxListingsPerSeller: { type: Number, default: 20, min: 1 },
    notifySubscribers: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Setting", settingSchema);