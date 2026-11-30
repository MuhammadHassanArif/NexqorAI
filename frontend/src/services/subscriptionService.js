import { apiClient } from "./apiClient";

export const subscriptionService = {
  // { plan, subscription, usage, projects, plans, invoices, paymentsMode }
  async getOverview() {
    const { data } = await apiClient.get("/subscription");
    return data;
  },

  // Returns { activated: true }, or { activated: false, url } when a real payment page must be opened
  async checkout({ plan, billing }) {
    const { data } = await apiClient.post("/subscription/checkout", { plan, billing });
    return data;
  },

  async cancel() {
    await apiClient.post("/subscription/cancel");
  },

  async resume() {
    await apiClient.post("/subscription/resume");
  },
};