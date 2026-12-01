import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import userModel from "../models/userModel.js";
import orderModel from "../models/orderModel.js";
import productModel from "../models/productModel.js";

const createToken = (user: { _id: unknown; role: string }): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    { id: String(user._id), role: user.role },
    secret,
    { expiresIn: "30d" }
  );
};

const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, contact } = req.body;

    if (!name || !email || !password || !contact) {
      res.status(400).json({
        success: false,
        message: "All fields are required",
      });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
      return;
    }

    const userExists = await userModel.findOne({ email });

    if (userExists) {
      res.status(400).json({
        success: false,
        message: "User already exists",
      });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new userModel({
      name,
      email,
      password: hashedPassword,
      contact,
      role: "user",
    });

    const user = await newUser.save();
    const token = createToken(user);

    res.status(200).json({
      success: true,
      userInfo: {
        userId: user._id,
        name: user.name,
        email: user.email,
        contact: user.contact,
        address: user.address,
        role: user.role,
        token,
      },
    });
  } catch (error: unknown) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "All fields are required",
      });
      return;
    }

    const user = await userModel.findOne({ email });

    if (!user) {
      res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    if (user.isBlocked) {
      res.status(403).json({
        success: false,
        message: "Your account is blocked. Contact admin.",
      });
      return;
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const token = createToken(user);

    res.status(200).json({
      success: true,
      userInfo: {
        userId: user._id,
        name: user.name,
        email: user.email,
        contact: user.contact,
        address: user.address,
        role: user.role,
        token,
      },
    });
  } catch (error: unknown) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const updateAddress = async (req: Request, res: Response): Promise<void> => {
  try {
    const { address } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Not Authorized. Login Again.",
      });
      return;
    }

    if (typeof address !== "string") {
      res.status(400).json({
        success: false,
        message: "Address must be a string",
      });
      return;
    }

    const user = await userModel.findByIdAndUpdate(
      userId,
      { address }
    );

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Address updated successfully",
    });
  } catch (error: unknown) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const getDashboardSummary = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const totalUsers = await userModel.countDocuments();
    const totalOrders = await orderModel.countDocuments();
    const totalProducts = await productModel.countDocuments();

    res.json({
      success: true,
      totalUsers,
      totalOrders,
      totalProducts,
    });
  } catch (error: unknown) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await userModel
      .find({ role: "user" })
      .select("-password");

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error: unknown) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const blockUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await userModel.findById(req.body.userId);

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isBlocked ? "blocked" : "unblocked"} successfully`,
    });
  } catch (error: unknown) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

export {
  registerUser,
  loginUser,
  updateAddress,
  getDashboardSummary,
  getAllUsers,
  blockUser,
};