import { loginUser, registerUser } from "../services/authService.js";

export async function register(request, response, next) {
  try {
    const result = await registerUser(request.body);
    response.status(201).json({ data: result });
  } catch (error) {
    next(error);
  }
}

export async function login(request, response, next) {
  try {
    const result = await loginUser(request.body);
    response.json({ data: result });
  } catch (error) {
    next(error);
  }
}

export function me(request, response) {
  response.json({ data: { user: request.user } });
}

export function logout(request, response) {
  response.json({ data: {}, message: "Logged out" });
}
