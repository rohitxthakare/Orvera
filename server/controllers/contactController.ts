import { Request, Response } from "express";
import contactModel from "../models/contactModel.js";

const sendMessage = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Not Authorized. Login Again.",
            });
            return;
        }

        const { message } = req.body;

        if (typeof message !== "string" || !message.trim()) {
            res.status(400).json({
                success: false,
                message: "Message is required",
            });
            return;
        }

        if (message.trim().length > 2000) {
            res.status(400).json({
                success: false,
                message: "Message cannot exceed 2000 characters",
            });
            return;
        }

        const newMessage = new contactModel({
            userId: req.user.id,
            message: message.trim(),
        });

        await newMessage.save();

        res.status(201).json({
            success: true,
            message: "Message sent successfully",
        });
    } catch (error: unknown) {
        res.status(500).json({
            success: false,
            message: "Unable to send message",
        });
    }
};

const getMessages = async (req: Request, res: Response): Promise<void> => {
    try {
        const messages = await contactModel.find({})

        res.status(200).json({
            success: true,
            messages,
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

export { sendMessage, getMessages };