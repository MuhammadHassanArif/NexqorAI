// A PRETEND payment provider, so the whole subscription flow can be tried without real money.
// Every payment provider has the same members: name, createCheckout() and cancelSubscription().
//
// createCheckout() answers in one of two ways:
//   { kind: "instant" }          there is no payment page, the plan is activated right away (this file)
//   { kind: "redirect", url }    send the visitor to the provider's payment page. The plan is activated
//                                later, when the provider calls our webhook (a real provider does this)
export const testProvider = {
  name: "test",

  async createCheckout() {
    return { kind: "instant" };
  },

  // A real provider would stop the automatic renewal at the company here
  async cancelSubscription() {},
};