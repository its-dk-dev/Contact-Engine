// models/idempotency.model.js

import mongoose from "mongoose";

const schema = new mongoose.Schema({
  tenantId: String,
  key: String,
  response: Object,
});

schema.index({ tenantId: 1, key: 1 }, { unique: true });

export default mongoose.model("Idempotency", schema);