import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import {
  createChannelMessage,
  listChannelMessages
} from "../controllers/messageController.js";
import { requireChannelAccess } from "../middleware/channelAccess.js";
import { validate } from "../middleware/validate.js";
import { createMessageSchema } from "../validators/messageSchemas.js";

const router = Router();

router.use(authenticate);
router.get("/:channelId/messages", requireChannelAccess, listChannelMessages);
router.post(
  "/:channelId/messages",
  requireChannelAccess,
  validate(createMessageSchema),
  createChannelMessage
);

export default router;
