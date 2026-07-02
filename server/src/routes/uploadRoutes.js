import { Router } from "express";
import { uploadAttachment } from "../controllers/uploadController.js";
import { authenticate } from "../middleware/authenticate.js";
import { upload } from "../middleware/upload.js";
import {
  requireWorkspaceMember
} from "../middleware/workspaceAccess.js";

const router = Router();

router.use(authenticate);
router.post(
  "/workspaces/:workspaceId/uploads",
  requireWorkspaceMember,
  upload.single("file"),
  uploadAttachment
);

export default router;
