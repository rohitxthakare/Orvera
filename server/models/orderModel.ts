import mongoose, { Schema, Document } from "mongoose";

interface IOrder extends Document {
    userId: string;
    items: any[];
    amount: number;
    address: Record<string, any>;
    status:
    | "Order Placed"
    | "Packing"
    | "Shipped"
    | "Out for Delivery"
    | "Delivered";
    paymentMethod: string;
    payment: boolean;
    paymentStatus: "Pending" | "Paid";
    date: number;
}

const orderSchema = new Schema({
    userId: { type: String, required: true },
    items: { type: [Schema.Types.Mixed], required: true },
    amount: { type: Number, required: true },
    address: { type: Object, required: true },
    status: {
        type: String,
        enum: [
            "Order Placed",
            "Packing",
            "Shipped",
            "Out for Delivery",
            "Delivered",
        ],
        default: "Order Placed",
    },
    paymentMethod: { type: String, required: true },
    payment: { type: Boolean, required: true, default: false },
    paymentStatus: {
        type: String,
        enum: ["Pending", "Paid"],
        default: "Pending",
    },
    date: { type: Number, required: true },
});

const orderModel =
    mongoose.models.order ||
    mongoose.model<IOrder>("order", orderSchema);

export default orderModel;