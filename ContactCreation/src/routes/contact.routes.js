import { Router } from "express";
import {
  createContactAPI,
  getContactAPI,
  bulkCreateContactsAPI,
  getImportStatusAPI,
} from "../controllers/contact.controller.js";

const router = Router();

router.post("/", createContactAPI);
router.get("/:id", getContactAPI);

router.post("/bulk", bulkCreateContactsAPI);
router.get("/imports/:importId", getImportStatusAPI);

export default router;