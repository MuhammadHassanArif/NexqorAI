import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { revokeOtherRefreshTokens } from "./tokenService.js";

export async function updateProfile(userId, { fullName, bio, notifications }) {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found.", { code: "NOT_FOUND" });

  if (fullName !== undefined) user.name = fullName;
  if (bio !== undefined) user.bio = bio;
  if (notifications) {
    for (const [key, value] of Object.entries(notifications)) {
      user.set(`notifications.${key}`, value);
    }
  }

  await user.save();
  return user.toJSON();
}

// The user must type the current password, even though they are logged in.
// Otherwise anyone who finds an unlocked computer could take over the account.
export async function changePassword(userId, { currentPassword, newPassword }, currentRefreshToken) {
  const user = await User.findById(userId).select("+password");

  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, "Your current password is not correct.", {
      fieldErrors: { currentPassword: "This is not your current password." },
      code: "WRONG_PASSWORD",
    });
  }
  if (await user.comparePassword(newPassword)) {
    throw new ApiError(400, "Choose a password that is different from the current one.", {
      fieldErrors: { newPassword: "The new password must be different from the current one." },
      code: "SAME_PASSWORD",
    });
  }

  // The User model hashes the new password before saving
  user.password = newPassword;
  await user.save();

  // Every other device is logged out. This one stays logged in.
  await revokeOtherRefreshTokens(userId, currentRefreshToken);
}