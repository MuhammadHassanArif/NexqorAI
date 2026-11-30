import * as subscriptionService from "../services/subscriptionService.js";

export async function overview(req, res) {
  const data = await subscriptionService.getSubscriptionOverview(req.user.id);
  res.json(data);
}

export async function checkout(req, res) {
  const result = await subscriptionService.startCheckout(req.user.id, req.body);
  res.json(result);
}

export async function cancel(req, res) {
  await subscriptionService.cancelSubscription(req.user.id);
  res.status(204).end();
}

export async function resume(req, res) {
  await subscriptionService.resumeSubscription(req.user.id);
  res.status(204).end();
}