import mongoose, { Schema, Document } from "mongoose";

interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    contact: string;
    address: string;
    role: "user" | "admin";
    cartData: Record<string, Record<string, number>>;
    isBlocked: boolean;
}

const userSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    contact: {
        type: String,
        required: true,
    },
    address: {
        type: String,
        default: "",
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
    },
    cartData: {
        type: Object,
        default: {},
    },
    isBlocked: {
        type: Boolean,
        default: false,
    },
});

const userModel =
    mongoose.models.user ||
    mongoose.model<IUser>("user", userSchema);

export default userModel;