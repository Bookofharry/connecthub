import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";

export async function authenticate(request, response, next) {
  try {
    const header = request.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      throw new ApiError("UNAUTHORIZED", "Authentication is required", 401);
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub).select("-passwordHash");

    if (!user || user.status !== "active") {
      throw new ApiError("UNAUTHORIZED", "Authentication is required", 401);
    }

    request.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl
    };

    next();
  } catch (error) {
    next(error);
  }
}
