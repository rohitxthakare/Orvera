import mongoose, { Schema, Document } from "mongoose";

interface IAiLimit extends Document {
    date: string;
    limit: Number;
}

const aiLimitSchema = new Schema({
    date: {
        type: String,
        required: true,
        unique: true,
    },

    limit: {
        type: Number,
        default: 0,
    },
});

const AiLimit =
    mongoose.models.ailimit ||
    mongoose.model<IAiLimit>("ailimit", aiLimitSchema);

export default AiLimit;