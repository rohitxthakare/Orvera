import type { Request, Response, NextFunction } from "express";
import { Groq } from "groq-sdk";
import dotenv from "dotenv";
import productModel from "../models/productModel.js";
import AiLimit from "../models/AiLimit.js";

dotenv.config();

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

const LIMIT = 5;

const summarize = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { productId } = req.body;

        // Validate product ID
        if (!productId) {
            res.status(400);
            throw new Error("Product ID is required.");
        }

        // Fetch product
        const product = await productModel.findById(productId);

        if (!product) {
            res.status(404);
            throw new Error("Product not found.");
        }

        // Check daily AI limit
        const date = new Date().toISOString().split("T")[0];

        let aiLimit = await AiLimit.findOne({ date });

        if (!aiLimit) {
            aiLimit = await AiLimit.create({
                date,
                limit: 0,
            });
        }

        if (aiLimit.limit >= LIMIT) {
            res.status(429);
            throw new Error(
                "AI limit exceeded. Your limit resets the next day."
            );
        }

        aiLimit.limit += 1;
        await aiLimit.save();

        // Generate summary using Groq
        const completion = await groq.chat.completions.create({
            model: "openai/gpt-oss-120b",
            temperature: 0.4,
            messages: [
                {
                    role: "system",
                    content: `You are an AI shopping assistant.

                    Your task is to summarize ecommerce products
                    to help customers understand them quickly.

                    Analyze the supplied product information and
                    generate a concise, easy-to-understand summary.

                    Include:
                    - A short product overview.
                    - Important features and benefits.
                    - Available sizes, if provided.
                    - Suitable usage or occasion, if supported by the data.

                    Do not invent product features, materials,
                    specifications, or benefits.

                    Do not include information that is not supplied.

                    Keep the summary customer-friendly and within
                    approximately 80-120 words.

                    Return only the summary as plain text.
                    Do not return JSON or markdown headings.`
                },
                {
                    role: "user",
                    content: JSON.stringify({
                        name: product.name,
                        description: product.description,
                        category: product.category,
                        price: product.price,
                        sizes: product.sizes,
                    }),
                },
            ],
        });

        const summary = completion.choices[0]?.message?.content;

        if (!summary) {
            throw new Error("No response from AI.");
        }

        res.status(200).json({
            success: true,
            summary,
            date,
            limit: LIMIT - aiLimit.limit,
        });
    } catch (error) {
        console.error("Summarize Product Error:", error);
        next(error);
    }
};

const generate = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { description } = req.body;

        if (typeof description !== "string" || !description.trim()) {
            res.status(400);
            throw new Error("Please enter a product description.");
        }

        if (description.trim().length > 5000) {
            res.status(400);
            throw new Error("Description cannot exceed 5000 characters.");
        }

        const date = new Date().toISOString().split("T")[0];

        let aiLimit = await AiLimit.findOne({ date });

        if (!aiLimit) {
            aiLimit = await AiLimit.create({
                date,
                limit: 0,
            });
        }

        if (aiLimit.limit >= LIMIT) {
            res.status(429);
            throw new Error(
                "AI limit exceeded. Your limit resets the next day."
            );
        }

        aiLimit.limit += 1;
        await aiLimit.save();

        const completion = await groq.chat.completions.create({
            model: "openai/gpt-oss-120b",
            temperature: 0.3,
            response_format: { type: "json_object" },
            messages: [
                {
                    role: "system",
                    content: `You are an ecommerce product data assistant.

Convert the admin's unstructured product paragraph into structured product data.

Return ONLY a valid JSON object with exactly these fields:
{
    "name": "string",
    "category": "string",
    "price": number or null,
    "description": "string",
    "sizes": ["string"],
    "bestSeller": boolean
}

Rules:
- Write a short, clear product name.
- Identify a suitable product category from the supplied information.
- Price must be a number only, without currency symbols. If no price is provided, return null. Never invent a price.
- Rewrite the description clearly and professionally, using only information supported by the paragraph. Do not invent materials, features, specifications, or benefits.
- Include only sizes explicitly mentioned. Use standard labels such as S, M, L, XL, XXL where applicable. If no sizes are mentioned, return an empty array.
- Set bestSeller to true only if the paragraph explicitly says the product is a best seller. Otherwise, return false.
- If a field cannot be determined, use an empty string, null, an empty array, or false as appropriate.
- Do not include markdown or explanations outside the JSON object.`
                },
                {
                    role: "user",
                    content: description.trim()
                }
            ]
        });

        const content = completion.choices[0]?.message?.content;

        if (!content) {
            throw new Error("No response received from AI.");
        }

        const productData = JSON.parse(content);

        res.status(200).json({
            success: true,
            productData,
            date,
            limit: LIMIT - aiLimit.limit,
        });
    } catch (error) {
        next(error);
    }
};

export { summarize, generate };