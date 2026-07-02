import { Router } from "express";
import {
  createChannel,
  listChannels
} from "../controllers/channelController.js";
import { validate } from "../middleware/validate.js";
import { requireWorkspaceAdmin } from "../middleware/workspaceAccess.js";
import { createChannelSchema } from "../validators/channelSchemas.js";

const router = Router({ mergeParams: true });

router.get("/", listChannels);
router.post("/", requireWorkspaceAdmin, validate(createChannelSchema), createChannel);

export default router;
