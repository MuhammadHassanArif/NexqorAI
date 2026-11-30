import mongoose from "mongoose";

// One document per payment (the "Billing history" list).
const invoiceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    plan: { type: String, required: true, maxlength: 20 },
    billing: { type: String, enum: ["monthly", "yearly"], required: true },
    description: { type: String, maxlength: 120 },
    amountCents: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "USD", maxlength: 3 },
    status: { type: String, enum: ["paid"], default: "paid" },
    provider: { type: String, maxlength: 40 },
    periodStart: { type: Date },
    periodEnd: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.user;
        return ret;
      },
    },
  },
);

invoiceSchema.index({ user: 1, createdAt: -1 });

export const Invoice = mongoose.model("Invoice", invoiceSchema);