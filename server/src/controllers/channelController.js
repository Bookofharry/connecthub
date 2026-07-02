import Channel from "../models/Channel.js";
import ChannelMember from "../models/ChannelMember.js";

export async function createChannel(request, response, next) {
  try {
    const channel = await Channel.create({
      ...request.body,
      workspaceId: request.params.workspaceId,
      createdBy: request.user.id
    });

    await ChannelMember.create({
      workspaceId: request.params.workspaceId,
      channelId: channel._id,
      userId: request.user.id,
      role: "member",
      joinedAt: new Date()
    });

    response.status(201).json({
      data: {
        channel: {
          id: channel._id,
          workspaceId: channel.workspaceId,
          name: channel.name,
          description: channel.description,
          type: channel.type,
          isArchived: channel.isArchived,
          createdAt: channel.createdAt
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function listChannels(request, response, next) {
  try {
    const channels = await Channel.find({
      workspaceId: request.params.workspaceId,
      deletedAt: null
    }).sort({ createdAt: 1 });

    response.json({
      data: {
        channels: channels.map((channel) => ({
          id: channel._id,
          workspaceId: channel.workspaceId,
          name: channel.name,
          description: channel.description,
          type: channel.type,
          isArchived: channel.isArchived,
          createdAt: channel.createdAt
        }))
      }
    });
  } catch (error) {
    next(error);
  }
}
