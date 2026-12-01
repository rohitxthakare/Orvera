import mongoose, { Schema, Document } from "mongoose";

interface IContact extends Document {
    userId: string;
    message: string;
}

const contactSchema = new Schema({
    userId: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
});

const contactModel =
    mongoose.models.contact ||
    mongoose.model<IContact>("contact", contactSchema);

export default contactModel;