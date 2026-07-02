import Channel from "../models/Channel.js";
import ChannelMember from "../models/ChannelMember.js";
import WorkspaceMember from "../models/WorkspaceMember.js";
import { ApiError } from "../utils/ApiError.js";

export async function requireChannelAccess(request, response, next) {
  try {
    const channel = await Channel.findOne({
      _id: request.params.channelId,
      deletedAt: null
    });

    if (!channel) {
      throw new ApiError("NOT_FOUND", "Channel not found", 404);
    }

    const workspaceMembership = await WorkspaceMember.findOne({
      workspaceId: channel.workspaceId,
      userId: request.user.id,
      status: "active"
    });

    if (!workspaceMembership) {
      throw new ApiError("FORBIDDEN", "You do not have access to this channel", 403);
    }

    if (channel.type === "private") {
      const channelMembership = await ChannelMember.findOne({
        channelId: channel._id,
        userId: request.user.id
      });

      if (!channelMembership) {
        throw new ApiError("FORBIDDEN", "You do not have access to this channel", 403);
      }
    }

    request.channel = channel;
    request.workspaceMembership = workspaceMembership;
    next();
  } catch (error) {
    next(error);
  }
}
