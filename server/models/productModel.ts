import mongoose, { Schema, Document } from "mongoose";

interface IProduct extends Document {
    name: string;
    description: string;
    price: number;
    image: string[];
    category: string;
    sizes: string[];
    bestSeller: boolean;
    ratings: {
        userId: string;
        rating: number;
    }[];
    date: number;
}

const productSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
    image: {
        type: [String],
        required: true,
    },
    category: {
        type: String,
        required: true,
    },
    sizes: {
        type: [String],
        default: [],
    },
    bestSeller: {
        type: Boolean,
        default: false,
    },
    ratings: [
        {
            userId: {
                type: String,
                required: true,
            },
            rating: {
                type: Number,
                required: true,
                min: 1,
                max: 5,
            },
        },
    ],
    date: {
        type: Number,
        required: true,
    },
});

const productModel =
    mongoose.models.product ||
    mongoose.model<IProduct>("product", productSchema);

export default productModel;