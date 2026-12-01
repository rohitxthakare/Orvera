import { Request, Response } from "express";
import { v2 as cloudinary } from "cloudinary";
import productModel from "../models/productModel.js";

const addProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      description,
      price,
      category,
      subCategory,
      sizes,
      bestSeller,
    } = req.body;

    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    const image1 = files?.image1?.[0];
    const image2 = files?.image2?.[0];
    const image3 = files?.image3?.[0];
    const image4 = files?.image4?.[0];

    const productImages = [image1, image2, image3, image4].filter(
      (image): image is Express.Multer.File => image !== undefined
    );

    const imageUrls = await Promise.all(
      productImages.map(async (image) => {
        const result = await cloudinary.uploader.upload(image.path, {
          resource_type: "image",
        });

        return result.secure_url;
      })
    );

    const productData = {
      name,
      description,
      price: Number(price),
      category,
      subCategory,
      sizes: JSON.parse(sizes),
      bestSeller: bestSeller === "true",
      image: imageUrls,
      date: Date.now(),
    };

    const product = new productModel(productData);
    await product.save();

    res.status(201).json({
      success: true,
      message: "Product added",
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

const listProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const products = await productModel.find({});

    res.status(200).json({
      success: true,
      products,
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

const removeProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    await productModel.findByIdAndDelete(req.body.id);

    res.status(200).json({
      success: true,
      message: "Product removed",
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

const getSingleProduct = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { productId } = req.body;
    const product = await productModel.findById(productId);

    res.status(200).json({
      success: true,
      product,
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

const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      _id,
      name,
      description,
      price,
      category,
      subCategory,
      sizes,
      bestSeller,
    } = req.body;

    const product = await productModel.findById(_id);

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }

    // Update basic fields
    product.name = name || product.name;
    product.description = description || product.description;
    product.price = price ? Number(price) : product.price;
    product.category = category || product.category;
    product.subCategory = subCategory || product.subCategory;
    product.sizes = sizes ? JSON.parse(sizes) : product.sizes;

    product.bestSeller =
      bestSeller !== undefined
        ? bestSeller === "true"
        : product.bestSeller;

    // Handle image updates
    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    let updatedImages: (string | null)[] = [...product.image];

    for (let i = 1; i <= 4; i++) {
      const file = files?.[`image${i}`]?.[0];
      const existing = req.body[`existingImage${i}`];

      if (file) {
        // Upload new image
        const result = await cloudinary.uploader.upload(file.path, {
          resource_type: "image",
        });

        updatedImages[i - 1] = result.secure_url;
      } else if (existing === "") {
        // Remove image from Cloudinary
        const toDelete = updatedImages[i - 1];

        if (toDelete) {
          const publicId = toDelete
            .split("/")
            .slice(-1)[0]
            .split(".")[0];

          await cloudinary.uploader.destroy(publicId);
        }

        updatedImages[i - 1] = null;
      } else if (existing) {
        // Keep existing image
        updatedImages[i - 1] = existing;
      }
    }

    product.image = updatedImages.filter(
      (image): image is string => Boolean(image)
    );

    await product.save();

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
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

const rateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { productId, rating } = req.body;

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Not Authorized. Login Again.",
      });
      return;
    }

    const userId = req.user.id;
    const numericRating = Number(rating);

    if (
      !productId ||
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid rating from 1 to 5",
      });
      return;
    }

    const product = await productModel.findById(productId);

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }

    const existingRating = product.ratings.find(
      (item: { userId: string; rating: number }) => item.userId === userId
    );

    if (existingRating) {
      existingRating.rating = numericRating;
    } else {
      product.ratings.push({
        userId,
        rating: numericRating,
      });
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: "Rating submitted successfully",
      product,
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
  addProduct,
  listProducts,
  removeProduct,
  getSingleProduct,
  updateProduct,
  rateProduct,
};