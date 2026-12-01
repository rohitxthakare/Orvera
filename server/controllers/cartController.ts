import { Request, Response } from "express";
import userModel from "../models/userModel.js";

const addToCart = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { itemId, size } = req.body;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
      return;
    }

    const userData = await userModel.findById(userId);

    if (!userData) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    const cartData = userData.cartData;

    if (cartData[itemId]) {
      cartData[itemId][size] = (cartData[itemId][size] || 0) + 1;
    } else {
      cartData[itemId] = { [size]: 1 };
    }

    await userModel.findByIdAndUpdate(userId, { cartData });

    res.json({
      success: true,
      message: "Added To Cart",
    });
  } catch (error: unknown) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Something went wrong",
    });
  }
};

const updateCart = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { itemId, size, quantity } = req.body;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
      return;
    }

    const userData = await userModel.findById(userId);

    if (!userData) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    const cartData = userData.cartData;

    if (!cartData[itemId]) {
      cartData[itemId] = {};
    }

    cartData[itemId][size] = quantity;

    await userModel.findByIdAndUpdate(userId, { cartData });

    res.json({
      success: true,
      message: "Cart Updated",
    });
  } catch (error: unknown) {
    res.json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Something went wrong",
    });
  }
};

const getUserCart = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
      return;
    }

    const userData = await userModel.findById(userId);

    if (!userData) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    const cartData = userData.cartData;

    res.json({
      success: true,
      cartData,
    });
  } catch (error: unknown) {
    res.json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Something went wrong",
    });
  }
};

export { addToCart, updateCart, getUserCart };