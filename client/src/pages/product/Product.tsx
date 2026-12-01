import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import type { ChangeEvent } from "react";
import type { Product as ProductType } from "../../redux/productSlice";
import { addToCart } from "../../redux/cartSlice";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import RelatedProducts from "./RelatedProducts";

interface Rating {
  rating: number;
}

interface ProductDetails extends ProductType {
  ratings?: Rating[];
}

interface RatingResponse {
  success: boolean;
  product: ProductDetails;
  message?: string;
}

interface AISummaryResponse {
  success: boolean;
  summary: string;
  date: string;
  limit: number;
  message?: string;
}

const Product = () => {
  const { productId } = useParams();
  const dispatch = useAppDispatch();

  const products = useAppSelector((state) => state.products.products);
  const currency = useAppSelector((state) => state.cart.currency);
  const userInfo = useAppSelector((state) => state.auth.userInfo);

  const [productData, setProductData] = useState<ProductDetails | null>(null);
  const [image, setImage] = useState("");
  const [size, setSize] = useState("");
  const [rating, setRating] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [aiSummary, setAiSummary] = useState("");
  const [summarizing, setSummarizing] = useState(false);
  const [limit, setLimit] = useState<number | null>(null);

  useEffect(() => {
    const product = products.find((item) => item._id === productId);

    if (product) {
      setProductData(product);
      setImage(product.image[0]);
    }
  }, [productId, products]);

  const handleAddToCart = () => {
    setError("");
    setSuccess("");

    if (!productData) return;

    if (!size) {
      setError("Please select a size.");
      return;
    }

    dispatch(
      addToCart({
        itemId: productData._id,
        size,
        token: userInfo.token,
      })
    )
      .unwrap()
      .then(() => {
        setSuccess("Added to Cart successfully.");
      })
      .catch((error) => {
        setError(error || "Unable to add item to cart.");
      });
  };

  const summarizeProduct = async () => {
    if (!productData) return;

    setError("");
    setSuccess("");
    setSummarizing(true);
    setAiSummary("");

    try {
      const response = await axios.post<AISummaryResponse>(
        `${import.meta.env.VITE_BACKEND_URL}/api/assistant/summarize`,
        {
          productId: productData._id,
        }
      );

      if (response.data.success) {
        setAiSummary(response.data.summary);
        setLimit(response.data.limit);
        setSuccess("Product summary generated successfully.");
      } else {
        setError(response.data.message || "Unable to summarize product.");
      }
    } catch (error: unknown) {
      setError(
        axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message || "Unable to summarize product."
          : error instanceof Error
            ? error.message
            : "Unable to summarize product."
      );
    } finally {
      setSummarizing(false);
    }
  };

  const ratings = productData?.ratings || [];

  const averageRating = ratings.length > 0
    ? (
      ratings.reduce((total, item) => total + item.rating, 0) /
      ratings.length
    ).toFixed(1)
    : "No ratings";

  const submitRating = async () => {
    if (!userInfo.token) {
      setError("Please login to rate this product.");
      return;
    }

    if (!rating) {
      setError("Please select a rating.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.post<RatingResponse>(
        `${import.meta.env.VITE_BACKEND_URL}/api/product/rate`,
        {
          productId,
          rating: Number(rating),
        },
        {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        }
      );

      if (response.data.success) {
        setProductData(response.data.product);
        setSuccess("Rating submitted successfully.");
        setRating("");
      }
    } catch (error: unknown) {
      setError(
        axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message || "Unable to submit rating."
          : error instanceof Error
            ? error.message
            : "Unable to submit rating."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <Navbar />

      <div className="px-4 sm:px-8 md:px-12 lg:px-16">

        {productData ? (
          <div className="my-12">

            <div className="flex flex-col gap-10 sm:flex-row">

              <div className="flex flex-col-reverse flex-1 gap-3 sm:flex-row">

                <div className="flex justify-start gap-2 sm:flex-col">
                  {productData.image.map((item, index) => (
                    <img
                      key={index}
                      src={item}
                      onClick={() => setImage(item)}
                      className={`w-16 cursor-pointer ${image === item ? "border border-black" : ""
                        }`}
                      alt={productData.name}
                    />
                  ))}
                </div>

                <div className="flex-1">
                  <img
                    src={image}
                    className="w-full max-h-96"
                    alt={productData.name}
                  />
                </div>

              </div>

              <div className="flex-1">

                <h1 className="text-2xl">
                  {productData.name}
                </h1>

                <p className="mt-2 text-sm text-gray-600">
                  {ratings.length > 0
                    ? `${averageRating} / 5 (${ratings.length} ratings)`
                    : "No ratings yet"}
                </p>

                <p className="mt-5 text-3xl">
                  {currency}{productData.price}
                </p>

                <p className="mt-5 text-sm text-gray-600">
                  {productData.description}
                </p>

                {error && (
                  <p className="mt-3 text-sm text-red-600">{error}</p>
                )}

                {success && (
                  <p className="mt-3 text-sm text-green-600">{success}</p>
                )}

                <div className="mt-5">
                  <button
                    onClick={summarizeProduct}
                    disabled={summarizing}
                    className="px-5 py-2 text-sm border border-gray-300 disabled:opacity-60"
                  >
                    {summarizing ? "Generating Summary..." : "Summarize with AI"}
                  </button>

                  {limit !== null && (
                    <p className="text-sm text-gray-500 mt-2">
                      AI limit: {limit}
                    </p>
                  )}

                  {aiSummary && (
                    <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-md">
                      <h3 className="text-sm font-medium mb-2">
                        AI Product Summary
                      </h3>

                      <p className="text-sm text-gray-600 leading-6 whitespace-pre-line">
                        {aiSummary}
                      </p>
                    </div>
                  )}
                </div>

                <div className="my-8">
                  <p className="mb-3 text-sm">
                    SELECT SIZE
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {productData.sizes?.map((item, index) => (
                      <button
                        key={index}
                        onClick={() => setSize(item)}
                        className={`px-4 py-2 border rounded ${size === item
                          ? "border-black"
                          : "bg-gray-100"
                          }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="px-8 py-2 text-sm text-white bg-black disabled:opacity-60"

                >
                  ADD TO CART
                </button>

                <div className="mt-8">
                  <p className="mb-3 text-sm">
                    RATE THIS PRODUCT
                  </p>

                  <div className="flex flex-wrap items-center gap-3">

                    <select
                      value={rating}
                      onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                        setRating(e.target.value)
                      }
                      className="px-2 text-sm border border-gray-300"


                    >
                      <option value="">Select Rating</option>
                      <option value="1">1/5</option>
                      <option value="2">2/5</option>
                      <option value="3">3/5</option>
                      <option value="4">4/5</option>
                      <option value="5">5/5</option>
                    </select>

                    <button
                      onClick={submitRating}
                      disabled={loading}
                      className="px-2 py-1 text-sm text-white bg-black disabled:opacity-60"

                    >
                      {loading ? "Submitting..." : "Submit Rating"}
                    </button>

                  </div>
                </div>

              </div>
            </div>

            <RelatedProducts
              products={products}
              productId={productData._id}
              category={productData.category}
            />

          </div>
        ) : (
          <p className="py-20 text-center text-gray-500">
            {products.length === 0 ? "Loading product..." : "Product not found."}
          </p>
        )}

      </div>

      <Footer />
    </div>
  );
};

export default Product;