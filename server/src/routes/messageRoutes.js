import { Router } from "express";
import {
  deleteMessage,
  updateMessage
} from "../controllers/messageController.js";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import { updateMessageSchema } from "../validators/messageSchemas.js";

const router = Router();

router.get("/messages/health", (request, response) => {
  response.json({ data: { status: "messages-ready" } });
});
router.patch(
  "/messages/:messageId",
  authenticate,
  validate(updateMessageSchema),
  updateMessage
);
router.delete("/messages/:messageId", authenticate, deleteMessage);

export default router;
