import WorkspaceMember from "../models/WorkspaceMember.js";
import { ApiError } from "../utils/ApiError.js";

export async function requireWorkspaceMember(request, response, next) {
  try {
    const membership = await WorkspaceMember.findOne({
      workspaceId: request.params.workspaceId,
      userId: request.user.id,
      status: "active"
    });

    if (!membership) {
      throw new ApiError("FORBIDDEN", "You do not have access to this workspace", 403);
    }

    request.workspaceMembership = membership;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireWorkspaceAdmin(request, response, next) {
  if (request.workspaceMembership?.role !== "admin") {
    return next(
      new ApiError("FORBIDDEN", "Admin access is required for this action", 403)
    );
  }

  return next();
}
