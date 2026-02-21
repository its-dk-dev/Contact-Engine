// services/contact.service.js

import Contact from "../models/contact.model.js";
import Idempotency from "../models/idempotency.model.js";
import { normalizeEmail, normalizePhone } from "../utils/normalize.js";

export const createContact = async (
  tenantId,
  contactPayload,
) => {
  // ---------------------------
  // 1️⃣ IDEMPOTENCY CHECK
  // ---------------------------

  const { name, email, phone, idempotencyKey } = contactPayload;

  const existingKey = await Idempotency.findOne({
    tenantId,
    key: idempotencyKey,
  });

  if (existingKey) {
    return existingKey.response;
  }

  // ---------------------------
  // 2️⃣ VALIDATION
  // ---------------------------


  if (!name && !email && !phone) {
    throw new Error("At least one of name/email/phone required");
  }

  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(phone);

  // ---------------------------
  // 3️⃣ DEDUPE CHECK
  // ---------------------------

  // build dedupe conditions safely
  const orConditions = [];

  if (normalizedEmail) {
    orConditions.push({ normalizedEmail });
  }

  if (normalizedPhone) {
    orConditions.push({ normalizedPhone });
  }

  let duplicate = null;

  if (orConditions.length > 0) {
    duplicate = await Contact.findOne({
      tenantId,
      $or: orConditions,
    });
  }

  if (duplicate) {
    const response = {
      status: "DUPLICATE",
      contactId: duplicate._id,
    };

    // ⚠️ optional improvement:
    // avoid duplicate idempotency insert errors
    await Idempotency.updateOne(
      { tenantId, key: idempotencyKey },
      { $setOnInsert: { response } },
    );

    return response;
  }

  // ---------------------------
  // 4️⃣ CREATE CONTACT
  // ---------------------------

  try {
    const contact = await Contact.create({
      tenantId,
      name,
      normalizedEmail,
      normalizedPhone,
    });

    const response = {
      status: "CREATED",
      contactId: contact._id,
    };

    await Idempotency.create({
      tenantId,
      key: idempotencyKey,
      response,
    });

    return response;
  } catch (err) {
    // 🔥 HANDLE RACE CONDITION
    if (err.code === 11000) {
      const existing = await Contact.findOne({
        tenantId,
        $or: [
          normalizedEmail ? { normalizedEmail } : null,
          normalizedPhone ? { normalizedPhone } : null,
        ].filter(Boolean),
      });

      return {
        status: "DUPLICATE",
        contactId: existing?._id,
      };
    }

    throw err;
  }
};