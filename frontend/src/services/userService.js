import { apiClient } from "./apiClient";

// The logged-in user's own account.
export const userService = {
  // Returns the updated user
  async updateProfile(values) {
    const { data } = await apiClient.patch("/users/me", values);
    return data.user;
  },

  async changePassword({ currentPassword, newPassword }) {
    await apiClient.patch("/users/me/password", { currentPassword, newPassword });
  },
};