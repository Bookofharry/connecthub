import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl
  };
}

function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, env.jwtSecret, {
    expiresIn: "1d"
  });
}

export async function registerUser(input) {
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash
  });

  return {
    token: signToken(user),
    user: publicUser(user)
  };
}

export async function loginUser(input) {
  const user = await User.findOne({ email: input.email });

  if (!user) {
    throw new ApiError("UNAUTHORIZED", "Invalid email or password", 401);
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);

  if (!passwordMatches) {
    throw new ApiError("UNAUTHORIZED", "Invalid email or password", 401);
  }

  return {
    token: signToken(user),
    user: publicUser(user)
  };
}
