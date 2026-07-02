import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import Attachment from "../models/Attachment.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import WorkspaceMember from "../models/WorkspaceMember.js";
import { getAccessibleChannel } from "../services/channelAccessService.js";

export function registerSocketHandlers(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const payload = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(payload.sub).select("name email avatarUrl");

      if (!user) {
        return next(new Error("UNAUTHORIZED"));
      }

      socket.user = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl
      };

      return next();
    } catch (error) {
      return next(new Error("UNAUTHORIZED"));
    }
  });

  const onlineUsers = new Map();

  io.on("connection", (socket) => {
    socket.join(`user:${socket.user.id}`);
    onlineUsers.set(socket.user.id, socket.user);

    socket.on("workspace:join", async ({ workspaceId }, acknowledge) => {
      const membership = await WorkspaceMember.findOne({
        workspaceId,
        userId: socket.user.id,
        status: "active"
      });

      if (!membership) {
        acknowledge?.({
          ok: false,
          error: {
            code: "FORBIDDEN",
            message: "You do not have access to this workspace"
          }
        });
        return;
      }

      socket.join(`workspace:${workspaceId}`);
      io.to(`workspace:${workspaceId}`).emit("presence:update", {
        workspaceId,
        userId: socket.user.id,
        user: socket.user,
        status: "online",
        lastSeenAt: null
      });
      acknowledge?.({ ok: true });
    });

    socket.on("channel:join", async ({ channelId }, acknowledge) => {
      const channel = await getAccessibleChannel(channelId, socket.user.id);

      if (!channel) {
        acknowledge?.({
          ok: false,
          error: {
            code: "FORBIDDEN",
            message: "You do not have access to this channel"
          }
        });
        return;
      }

      socket.join(`channel:${channelId}`);
      acknowledge?.({ ok: true });
    });

    socket.on("channel:leave", ({ channelId }) => {
      socket.leave(`channel:${channelId}`);
    });

    socket.on("typing:start", async ({ channelId }) => {
      const channel = await getAccessibleChannel(channelId, socket.user.id);

      if (!channel) {
        return;
      }

      socket.to(`channel:${channelId}`).emit("typing:start", {
        channelId,
        user: socket.user
      });
    });

    socket.on("typing:stop", async ({ channelId }) => {
      const channel = await getAccessibleChannel(channelId, socket.user.id);

      if (!channel) {
        return;
      }

      socket.to(`channel:${channelId}`).emit("typing:stop", {
        channelId,
        userId: socket.user.id
      });
    });

    socket.on("message:send", async (payload, acknowledge) => {
      try {
        const channel = await getAccessibleChannel(
          payload.channelId,
          socket.user.id
        );

        if (!channel) {
          throw new Error("You do not have access to this channel");
        }

        if (!payload.body?.trim() && !payload.attachmentIds?.length) {
          throw new Error("Message body or attachment is required");
        }

        const message = await Message.create({
          workspaceId: channel.workspaceId,
          channelId: channel._id,
          senderId: socket.user.id,
          body: payload.body?.trim() || "",
          attachmentIds: payload.attachmentIds || []
        });

        const attachments = await Attachment.find({
          _id: { $in: payload.attachmentIds || [] },
          workspaceId: channel.workspaceId,
          uploadedBy: socket.user.id
        });

        if (attachments.length > 0) {
          await Attachment.updateMany(
            {
              _id: { $in: attachments.map((attachment) => attachment._id) }
            },
            {
              messageId: message._id
            }
          );
        }

        const eventPayload = {
          clientMessageId: payload.clientMessageId,
          message: {
            id: message._id,
            workspaceId: message.workspaceId,
            channelId: message.channelId,
            sender: socket.user,
            body: message.body,
            attachments: attachments.map((attachment) => ({
              id: attachment._id,
              fileName: attachment.fileName,
              mimeType: attachment.mimeType,
              sizeBytes: attachment.sizeBytes,
              url: attachment.url
            })),
            editedAt: null,
            deletedAt: null,
            createdAt: message.createdAt
          }
        };

        io.to(`channel:${payload.channelId}`).emit("message:new", eventPayload);
        acknowledge?.({ ok: true, data: eventPayload });
      } catch (error) {
        acknowledge?.({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: error.message
          }
        });
      }
    });

    socket.on("message:update", async (payload, acknowledge) => {
      try {
        const message = await Message.findOne({
          _id: payload.messageId,
          deletedAt: null
        });

        if (!message) {
          throw new Error("Message not found");
        }

        if (message.senderId.toString() !== socket.user.id) {
          throw new Error("You cannot edit this message");
        }

        const channel = await getAccessibleChannel(
          message.channelId,
          socket.user.id
        );

        if (!channel) {
          throw new Error("You do not have access to this channel");
        }

        if (!payload.body?.trim()) {
          throw new Error("Message body is required");
        }

        message.body = payload.body.trim();
        message.editedAt = new Date();
        await message.save();

        const eventPayload = {
          message: {
            id: message._id,
            workspaceId: message.workspaceId,
            channelId: message.channelId,
            sender: socket.user,
            body: message.body,
            attachments: [],
            editedAt: message.editedAt,
            deletedAt: null,
            createdAt: message.createdAt
          }
        };

        io.to(`channel:${message.channelId}`).emit("message:update", eventPayload);
        acknowledge?.({ ok: true, data: eventPayload });
      } catch (error) {
        acknowledge?.({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: error.message
          }
        });
      }
    });

    socket.on("message:delete", async (payload, acknowledge) => {
      try {
        const message = await Message.findOne({
          _id: payload.messageId,
          deletedAt: null
        });

        if (!message) {
          throw new Error("Message not found");
        }

        if (message.senderId.toString() !== socket.user.id) {
          throw new Error("You cannot delete this message");
        }

        const channel = await getAccessibleChannel(
          message.channelId,
          socket.user.id
        );

        if (!channel) {
          throw new Error("You do not have access to this channel");
        }

        message.body = "";
        message.deletedAt = new Date();
        await message.save();

        const eventPayload = {
          messageId: message._id,
          channelId: message.channelId,
          deletedAt: message.deletedAt
        };

        io.to(`channel:${message.channelId}`).emit("message:delete", eventPayload);
        acknowledge?.({ ok: true, data: eventPayload });
      } catch (error) {
        acknowledge?.({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: error.message
          }
        });
      }
    });

    socket.on("disconnect", () => {
      onlineUsers.delete(socket.user.id);
      socket.broadcast.emit("presence:update", {
        userId: socket.user.id,
        user: socket.user,
        status: "offline",
        lastSeenAt: new Date().toISOString()
      });
    });
  });
}
