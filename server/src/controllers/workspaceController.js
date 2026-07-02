import Workspace from "../models/Workspace.js";
import WorkspaceMember from "../models/WorkspaceMember.js";
import User from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";

function serializeMember(membership) {
  return {
    id: membership._id,
    role: membership.role,
    status: membership.status,
    joinedAt: membership.joinedAt,
    user: {
      id: membership.userId._id,
      name: membership.userId.name,
      email: membership.userId.email,
      avatarUrl: membership.userId.avatarUrl
    }
  };
}

export async function createWorkspace(request, response, next) {
  try {
    const workspace = await Workspace.create({
      ...request.body,
      ownerId: request.user.id
    });

    await WorkspaceMember.create({
      workspaceId: workspace._id,
      userId: request.user.id,
      role: "admin",
      status: "active",
      joinedAt: new Date()
    });

    response.status(201).json({
      data: {
        workspace: {
          id: workspace._id,
          name: workspace.name,
          slug: workspace.slug,
          role: "admin"
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function listWorkspaces(request, response, next) {
  try {
    const memberships = await WorkspaceMember.find({
      userId: request.user.id,
      status: "active"
    }).populate("workspaceId");

    response.json({
      data: {
        workspaces: memberships.map((membership) => ({
          id: membership.workspaceId._id,
          name: membership.workspaceId.name,
          slug: membership.workspaceId.slug,
          role: membership.role
        }))
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function listWorkspaceMembers(request, response, next) {
  try {
    const members = await WorkspaceMember.find({
      workspaceId: request.params.workspaceId,
      status: "active"
    })
      .populate("userId", "name email avatarUrl")
      .sort({ role: 1, joinedAt: 1 });

    response.json({
      data: {
        members: members.map(serializeMember)
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function inviteWorkspaceMember(request, response, next) {
  try {
    const user = await User.findOne({ email: request.body.email });

    if (!user) {
      throw new ApiError(
        "NOT_FOUND",
        "No registered user exists with that email",
        404
      );
    }

    const membership = await WorkspaceMember.findOneAndUpdate(
      {
        workspaceId: request.params.workspaceId,
        userId: user._id
      },
      {
        workspaceId: request.params.workspaceId,
        userId: user._id,
        role: request.body.role,
        status: "active",
        joinedAt: new Date()
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    ).populate("userId", "name email avatarUrl");

    response.status(201).json({
      data: {
        member: serializeMember(membership)
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function removeWorkspaceMember(request, response, next) {
  try {
    if (request.params.userId === request.user.id) {
      throw new ApiError("VALIDATION_ERROR", "You cannot remove yourself", 400);
    }

    const membership = await WorkspaceMember.findOneAndUpdate(
      {
        workspaceId: request.params.workspaceId,
        userId: request.params.userId,
        status: "active"
      },
      {
        status: "removed"
      },
      {
        new: true
      }
    );

    if (!membership) {
      throw new ApiError("NOT_FOUND", "Workspace member not found", 404);
    }

    response.json({
      data: {
        memberId: membership._id,
        userId: membership.userId,
        status: membership.status
      },
      message: "Member removed"
    });
  } catch (error) {
    next(error);
  }
}
