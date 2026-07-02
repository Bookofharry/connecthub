import mongoose from "mongoose";

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true
    },
    description: {
      type: String,
      default: ""
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    avatarUrl: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

export default mongoose.model("Workspace", workspaceSchema);
