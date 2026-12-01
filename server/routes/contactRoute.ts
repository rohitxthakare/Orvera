import express from "express";
import auth from "../middleware/auth.js";
import adminAuth from "../middleware/adminAuth.js";
import {
  sendMessage,
  getMessages,
} from "../controllers/contactController.js";

const contactRouter = express.Router();

contactRouter.post("/", auth, sendMessage);
contactRouter.get("/admin", adminAuth, getMessages);

export default contactRouter;
