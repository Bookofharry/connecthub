import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true
    },
    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    fileName: {
      type: String,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    sizeBytes: {
      type: Number,
      required: true
    },
    storageProvider: {
      type: String,
      enum: ["local", "cloudinary"],
      default: "local"
    },
    url: {
      type: String,
      required: true
    },
    publicId: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

attachmentSchema.index({ workspaceId: 1, createdAt: 1 });
attachmentSchema.index({ messageId: 1 });

export default mongoose.model("Attachment", attachmentSchema);
