import Channel from "../models/Channel.js";
import Message from "../models/Message.js";
import WorkspaceMember from "../models/WorkspaceMember.js";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function searchWorkspace(request, response, next) {
  try {
    const query = request.query.q?.trim() || "";
    const type = request.query.type || "all";

    if (!query) {
      return response.json({
        data: {
          users: [],
          channels: [],
          messages: []
        }
      });
    }

    const pattern = new RegExp(escapeRegex(query), "i");
    const workspaceId = request.params.workspaceId;
    const results = {
      users: [],
      channels: [],
      messages: []
    };

    if (type === "all" || type === "users") {
      const members = await WorkspaceMember.find({
        workspaceId,
        status: "active"
      })
        .populate({
          path: "userId",
          match: {
            $or: [{ name: pattern }, { email: pattern }]
          },
          select: "name email avatarUrl"
        })
        .limit(10);

      results.users = members
        .filter((member) => member.userId)
        .map((member) => ({
          id: member.userId._id.toString(),
          name: member.userId.name,
          email: member.userId.email,
          avatarUrl: member.userId.avatarUrl,
          role: member.role
        }));
    }

    if (type === "all" || type === "channels") {
      const channels = await Channel.find({
        workspaceId,
        deletedAt: null,
        $or: [{ name: pattern }, { description: pattern }]
      })
        .sort({ name: 1 })
        .limit(10);

      results.channels = channels.map((channel) => ({
        id: channel._id.toString(),
        name: channel.name,
        description: channel.description,
        type: channel.type
      }));
    }

    if (type === "all" || type === "messages") {
      const messages = await Message.find({
        workspaceId,
        deletedAt: null,
        body: pattern
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate("senderId", "name email avatarUrl");

      results.messages = messages.map((message) => ({
        id: message._id.toString(),
        channelId: message.channelId?.toString(),
        body: message.body,
        createdAt: message.createdAt,
        sender: message.senderId
          ? {
              id: message.senderId._id.toString(),
              name: message.senderId.name,
              email: message.senderId.email,
              avatarUrl: message.senderId.avatarUrl
            }
          : null
      }));
    }

    return response.json({ data: results });
  } catch (error) {
    return next(error);
  }
}
