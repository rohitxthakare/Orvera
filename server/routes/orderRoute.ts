import express from "express";
import {
    placeOrder,
    allOrders,
    userOrders,
    updateStatus,
    updatePaymentStatus,
} from "../controllers/orderController.js";
import adminAuth from "../middleware/adminAuth.js";
import auth from "../middleware/auth.js";

const orderRouter = express.Router();

orderRouter.post("/list", adminAuth, allOrders);
orderRouter.post("/status", adminAuth, updateStatus);
orderRouter.post("/place", auth, placeOrder);
orderRouter.post("/payment-status", adminAuth, updatePaymentStatus);
orderRouter.post("/userorders", auth, userOrders);

export default orderRouter;
