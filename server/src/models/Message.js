import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true
    },
    channelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Channel",
      default: null
    },
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    body: {
      type: String,
      default: "",
      trim: true
    },
    type: {
      type: String,
      enum: ["channel", "direct"],
      default: "channel"
    },
    attachmentIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Attachment"
      }
    ],
    editedAt: {
      type: Date,
      default: null
    },
    deletedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

messageSchema.index({ channelId: 1, createdAt: 1 });
messageSchema.index({ conversationId: 1, createdAt: 1 });
messageSchema.index({ workspaceId: 1, createdAt: 1 });
messageSchema.index({ body: "text" });

export default mongoose.model("Message", messageSchema);
