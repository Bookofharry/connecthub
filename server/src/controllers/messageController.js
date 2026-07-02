import Attachment from "../models/Attachment.js";
import Message from "../models/Message.js";
import WorkspaceMember from "../models/WorkspaceMember.js";
import { ApiError } from "../utils/ApiError.js";

function serializeAttachment(attachment) {
  return {
    id: attachment._id,
    fileName: attachment.fileName,
    mimeType: attachment.mimeType,
    sizeBytes: attachment.sizeBytes,
    url: attachment.url
  };
}

function serializeMessage(message) {
  const sender = message.senderId;

  return {
    id: message._id,
    workspaceId: message.workspaceId,
    channelId: message.channelId,
    sender: sender?._id
      ? {
          id: sender._id,
          name: sender.name,
          email: sender.email,
          avatarUrl: sender.avatarUrl
        }
      : null,
    body: message.body,
    attachments: Array.isArray(message.attachmentIds)
      ? message.attachmentIds
          .filter((attachment) => attachment?._id)
          .map(serializeAttachment)
      : [],
    editedAt: message.editedAt,
    deletedAt: message.deletedAt,
    createdAt: message.createdAt
  };
}

export async function listChannelMessages(request, response, next) {
  try {
    const limit = Math.min(Number(request.query.limit || 50), 100);
    const query = {
      channelId: request.params.channelId,
      deletedAt: null
    };

    if (request.query.before) {
      query._id = { $lt: request.query.before };
    }

    const messages = await Message.find(query)
      .sort({ _id: -1 })
      .limit(limit)
      .populate("senderId", "name email avatarUrl")
      .populate("attachmentIds");

    const orderedMessages = messages.reverse();

    response.json({
      data: {
        messages: orderedMessages.map(serializeMessage),
        nextCursor: orderedMessages[0]?._id || null
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function createChannelMessage(request, response, next) {
  try {
    const message = await Message.create({
      workspaceId: request.channel.workspaceId,
      channelId: request.channel._id,
      senderId: request.user.id,
      body: request.body.body,
      attachmentIds: request.body.attachmentIds
    });

    if (request.body.attachmentIds.length > 0) {
      await Attachment.updateMany(
        {
          _id: { $in: request.body.attachmentIds },
          workspaceId: request.channel.workspaceId,
          uploadedBy: request.user.id
        },
        {
          messageId: message._id
        }
      );
    }

    const populatedMessage = await message.populate([
      { path: "senderId", select: "name email avatarUrl" },
      { path: "attachmentIds" }
    ]);

    response.status(201).json({
      data: {
        message: serializeMessage(populatedMessage)
      }
    });
  } catch (error) {
    next(error);
  }
}

async function findMessageForMutation(messageId, userId) {
  const message = await Message.findOne({
    _id: messageId,
    deletedAt: null
  });

  if (!message) {
    throw new ApiError("NOT_FOUND", "Message not found", 404);
  }

  const isAuthor = message.senderId.toString() === userId;

  if (isAuthor) {
    return message;
  }

  const adminMembership = await WorkspaceMember.findOne({
    workspaceId: message.workspaceId,
    userId,
    role: "admin",
    status: "active"
  });

  if (!adminMembership) {
    throw new ApiError("FORBIDDEN", "You cannot modify this message", 403);
  }

  return message;
}

export async function updateMessage(request, response, next) {
  try {
    const message = await findMessageForMutation(
      request.params.messageId,
      request.user.id
    );

    message.body = request.body.body;
    message.editedAt = new Date();
    await message.save();

    const populatedMessage = await message.populate([
      { path: "senderId", select: "name email avatarUrl" },
      { path: "attachmentIds" }
    ]);

    response.json({
      data: {
        message: serializeMessage(populatedMessage)
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteMessage(request, response, next) {
  try {
    const message = await findMessageForMutation(
      request.params.messageId,
      request.user.id
    );

    message.body = "";
    message.deletedAt = new Date();
    await message.save();

    response.json({
      data: {
        messageId: message._id,
        channelId: message.channelId,
        deletedAt: message.deletedAt
      },
      message: "Message deleted"
    });
  } catch (error) {
    next(error);
  }
}
