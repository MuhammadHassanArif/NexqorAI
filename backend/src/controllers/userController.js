import * as userService from "../services/userService.js";
import { REFRESH_COOKIE_NAME } from "../utils/cookies.js";

export async function updateProfile(req, res) {
  const user = await userService.updateProfile(req.user.id, req.body);
  res.json({ user });
}

export async function changePassword(req, res) {
  await userService.changePassword(req.user.id, req.body, req.cookies[REFRESH_COOKIE_NAME]);
  res.status(204).end();
}