import mongoose from "mongoose";

const workspaceMemberSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    role: {
      type: String,
      enum: ["admin", "member"],
      default: "member"
    },
    status: {
      type: String,
      enum: ["active", "invited", "removed"],
      default: "active"
    },
    joinedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

workspaceMemberSchema.index({ workspaceId: 1, userId: 1 }, { unique: true });
workspaceMemberSchema.index({ userId: 1, status: 1 });
workspaceMemberSchema.index({ workspaceId: 1, role: 1 });

export default mongoose.model("WorkspaceMember", workspaceMemberSchema);
