
import express from "express";
import cors from "cors";
import "dotenv/config";

import connectDB from "./config/mongodb.js";
import connectCloudinary from "./config/cloudinary.js";

import userRouter from "./routes/userRoute.js";
import productRouter from "./routes/productRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import contactRouter from "./routes/contactRoute.js";
import assistantRoute from "./routes/assistantRoute.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

connectDB();
connectCloudinary();

// Middleware
app.use(express.json());
app.use(
    cors({
        origin: process.env.CLIENT_URL
    })
);

// API endpoints
app.use("/api/user", userRouter);
app.use("/api/product", productRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);
app.use("/api/contact", contactRouter);
app.use("/api/admin", userRouter);
app.use("/api/assistant", assistantRoute);

// Default route
app.get("/", (_req, res) => {
    res.send("API is running...");
});

// Start server
if (process.env.NODE_ENV !== "production") {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}

export default app;