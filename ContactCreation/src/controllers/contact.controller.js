import Contact from "../models/contact.model.js";
import { createContact } from "../services/contact.service.js";

export const createContactAPI = async (req, res, next) => {
  try {
    const tenantId = req.headers["x-tenant-id"];
    // const idempotencyKey = req.headers["idempotency-key"];
    const { idempotencyKey } = req.body;

    if (!tenantId || !idempotencyKey) {
      return res.status(400).json({
        message: "tenantId header and idempotencyKey body field required",
      });
    }

    const result = await createContact(
      tenantId,
      req.body
    );

    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

export const getContactAPI = async (req, res, next) => {
  try {
    const tenantId = req.headers["x-tenant-id"];
    const { id } = req.params;

    const contact = await Contact.findOne({
      _id: id,
      tenantId,
    });

    if (!contact) {
      return res.status(404).json({ message: "Contact not found" });
    }

    res.json(contact);
  } catch (err) {
    next(err);
  }
};

export const bulkCreateContactsAPI = async (req, res) => {
  res.json({
    message: "Bulk import engine coming in Requirement 2",
  });
};

export const getImportStatusAPI = async (req, res) => {
  res.json({
    message: "Import status API coming soon",
  });
};