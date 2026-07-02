import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    avatarUrl: {
      type: String,
      default: null
    },
    bio: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["active", "disabled"],
      default: "active"
    },
    lastSeenAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

userSchema.index({ name: "text", email: "text" });

export default mongoose.model("User", userSchema);
