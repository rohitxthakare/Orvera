import express from "express";
import auth from "../middleware/auth.js";
import adminAuth from "../middleware/adminAuth.js";
import {
  loginUser,
  registerUser,
  getDashboardSummary,
  updateAddress,
  getAllUsers,
  blockUser,
} from "../controllers/userController.js";

const userRouter = express.Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.put("/address", auth, updateAddress);
userRouter.get("/admin/summary", adminAuth, getDashboardSummary);
userRouter.get("/all", adminAuth, getAllUsers);
userRouter.put("/block", adminAuth, blockUser);

export default userRouter;