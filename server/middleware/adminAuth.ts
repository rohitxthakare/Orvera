import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

const adminAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Not Authorized. Login Again.",
    });
    return;
  }

  const token = authHeader.split(" ")[1];
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    res.status(500).json({
      success: false,
      message: "JWT_SECRET is not configured.",
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, secret);

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "string"
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid token. Login Again.",
      });
      return;
    }

    const user = await userModel.findById(decoded.id);

    if (!user || user.role !== "admin") {
      res.status(403).json({
        success: false,
        message: "Access Denied. Admin Only.",
      });
      return;
    }

    req.user = {
      id: String(user._id),
      role: user.role,
    };

    next();
  } catch (error: unknown) {
    res.status(401).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Authentication failed.",
    });
  }
};

export default adminAuth;