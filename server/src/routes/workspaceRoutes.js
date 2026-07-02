import { Router } from "express";
import {
  createWorkspace,
  inviteWorkspaceMember,
  listWorkspaceMembers,
  listWorkspaces,
  removeWorkspaceMember
} from "../controllers/workspaceController.js";
import { searchWorkspace } from "../controllers/searchController.js";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import {
  requireWorkspaceAdmin,
  requireWorkspaceMember
} from "../middleware/workspaceAccess.js";
import {
  createWorkspaceSchema,
  inviteWorkspaceMemberSchema
} from "../validators/workspaceSchemas.js";
import channelRoutes from "./nestedChannelRoutes.js";

const router = Router();

router.use(authenticate);
router.get("/", listWorkspaces);
router.post("/", validate(createWorkspaceSchema), createWorkspace);
router.get("/:workspaceId/members", requireWorkspaceMember, listWorkspaceMembers);
router.get("/:workspaceId/search", requireWorkspaceMember, searchWorkspace);
router.post(
  "/:workspaceId/invites",
  requireWorkspaceMember,
  requireWorkspaceAdmin,
  validate(inviteWorkspaceMemberSchema),
  inviteWorkspaceMember
);
router.delete(
  "/:workspaceId/members/:userId",
  requireWorkspaceMember,
  requireWorkspaceAdmin,
  removeWorkspaceMember
);
router.use("/:workspaceId/channels", requireWorkspaceMember, channelRoutes);

export default router;
