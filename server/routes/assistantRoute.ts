import express from "express";
import { generate, summarize } from "../controllers/assistantController.js";
import adminAuth from "../middleware/adminAuth.js";

const assistantRouter = express.Router();

assistantRouter.post("/summarize", summarize);
assistantRouter.post("/generate", adminAuth, generate);

export default assistantRouter;