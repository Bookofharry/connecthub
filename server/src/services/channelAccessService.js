import Channel from "../models/Channel.js";
import ChannelMember from "../models/ChannelMember.js";
import WorkspaceMember from "../models/WorkspaceMember.js";

export async function getAccessibleChannel(channelId, userId) {
  const channel = await Channel.findOne({
    _id: channelId,
    deletedAt: null
  });

  if (!channel) {
    return null;
  }

  const workspaceMembership = await WorkspaceMember.findOne({
    workspaceId: channel.workspaceId,
    userId,
    status: "active"
  });

  if (!workspaceMembership) {
    return null;
  }

  if (channel.type === "private") {
    const channelMembership = await ChannelMember.findOne({
      channelId: channel._id,
      userId
    });

    if (!channelMembership) {
      return null;
    }
  }

  return channel;
}
