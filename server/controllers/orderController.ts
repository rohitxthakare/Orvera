import { Request, Response } from "express";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";

const placeOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Not Authorized. Login Again.",
      });
      return;
    }

    const userId = req.user.id;

    const {
      items,
      amount,
      name,
      email,
      address,
      contact,
      paymentMethod,
    } = req.body;

    // Validate items
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
      return;
    }

    // Validate delivery details
    if (!name || !email || !address || !contact) {
      res.status(400).json({
        success: false,
        message: "All delivery details are required",
      });
      return;
    }

    // Payment Method
    if (paymentMethod === "cod") {
      // Cash on Delivery
      const orderData = {
        userId,
        items,
        address: {
          name,
          email,
          address,
          contact,
        },
        amount,
        paymentMethod: "COD",
        payment: false,
        paymentStatus: "Pending",
        status: "Order Placed",
        date: Date.now(),
      };

      const newOrder = new orderModel(orderData);
      await newOrder.save();

      await userModel.findByIdAndUpdate(userId, {
        cartData: {},
      });

      res.status(201).json({
        success: true,
        message: "Order placed successfully",
      });
      return;
    } else if (paymentMethod === "stripe") {
      // Stripe Payment
    }
  } catch (error: unknown) {
    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : "Something went wrong",
    });
  }
};

const allOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const orders = await orderModel.find({});

    res.json({
      success: true,
      orders,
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

const userOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Not Authorized. Login Again.",
      });
      return;
    }

    const userId = req.user.id;
    const orders = await orderModel.find({ userId });

    res.json({
      success: true,
      orders,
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

const updateStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId, status } = req.body;

    const validStatuses = [
      "Order Placed",
      "Packing",
      "Shipped",
      "Out for Delivery",
      "Delivered",
    ];

    if (!validStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
      return;
    }

    const updated = await orderModel.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    );

    if (!updated) {
      res.status(404).json({
        success: false,
        message: "Order not found",
      });
      return;
    }

    res.json({
      success: true,
      message: "Order status updated",
      order: updated,
    });
  } catch (error: unknown) {
    res.status(500).json({
      success: false,
      message: "Error updating order status",
    });
  }
};

const updatePaymentStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { orderId, paymentStatus } = req.body;

    if (!["Pending", "Paid"].includes(paymentStatus)) {
      res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
      return;
    }

    // Update order
    await orderModel.findByIdAndUpdate(orderId, {
      paymentStatus,
    });

    res.json({
      success: true,
      message: "Payment status updated",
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

export {
  placeOrder,
  allOrders,
  userOrders,
  updateStatus,
  updatePaymentStatus,
};
