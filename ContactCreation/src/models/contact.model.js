// models/contact.model.js

import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true },

    name: String,

    normalizedEmail: {
      type: String,
      index: true,
      sparse: true,
    },

    normalizedPhone: {
      type: String,
      index: true,
      sparse: true,
    },
  },
  { timestamps: true }
);

// 🔥 concurrency-safe dedupe
contactSchema.index(
  { tenantId: 1, normalizedEmail: 1 },
  { unique: true, sparse: true }
);

contactSchema.index(
  { tenantId: 1, normalizedPhone: 1 },
  { unique: true, sparse: true }
);

export default mongoose.model("Contact", contactSchema);