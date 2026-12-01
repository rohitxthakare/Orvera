import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import type { FormEvent, ChangeEvent } from "react";
import type { Product } from "../../redux/productSlice";
import { useNavigate } from "react-router-dom";

import { selectCartAmount, clearCart } from "../../redux/cartSlice";
import CartTotal from "../../components/CartTotal";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import axios from "axios";

interface FormData {
  name: string;
  email: string;
  address: string;
  contact: string;
}

interface OrderResponse {
  success: boolean;
  message?: string;
}

type OrderItem = Product & {
  size: string;
  quantity: number;
};

const PlaceOrder = () => {
  const [method, setMethod] = useState<"cod" | "stripe">("cod");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const userInfo = useAppSelector((state) => state.auth.userInfo);
  const cartItems = useAppSelector((state) => state.cart.cartItems);
  const products = useAppSelector((state) => state.products.products);
  const delivery_fee = useAppSelector((state) => state.cart.delivery_fee);

  const cartAmount = useAppSelector(selectCartAmount);

  const [formData, setFormData] = useState<FormData>({
    name: userInfo.name || "",
    email: userInfo.email || "",
    address: userInfo.address || "",
    contact: userInfo.contact || "",
  });

  useEffect(() => {
    setFormData({
      name: userInfo.name || "",
      email: userInfo.email || "",
      address: userInfo.address || "",
      contact: userInfo.contact || "",
    });
  }, [userInfo]);

  const onChangeHandler = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const onSubmitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!userInfo.token) {
      setError("Please login to place an order");
      navigate("/login");
      return;
    }

    const orderItems: OrderItem[] = [];

    // Prepare items array
    for (const itemId in cartItems) {
      for (const size in cartItems[itemId]) {
        if (cartItems[itemId][size] > 0) {
          const itemInfo = products.find(
            (product) => product._id === itemId
          );

          if (itemInfo) {
            orderItems.push({
              ...itemInfo,
              size,
              quantity: cartItems[itemId][size],
            });
          }
        }
      }
    }

    if (orderItems.length === 0) {
      setError("Your cart is empty");
      return;
    }

    const orderData = {
      address: formData.address,
      name: formData.name,
      email: formData.email,
      contact: formData.contact,
      items: orderItems,
      amount: cartAmount + delivery_fee,
      paymentMethod: method,
    };

    try {
      setLoading(true);

      if (method === "cod") {
        const response = await axios.post<OrderResponse>(
          `${import.meta.env.VITE_BACKEND_URL}/api/order/place`,
          orderData,
          {
            headers: {
              Authorization: `Bearer ${userInfo.token}`,
            },
          }
        );

        if (response.data.success) {
          setSuccess("Order placed successfully!");
          dispatch(clearCart());
          navigate("/orders");
        } else {
          setError(response.data.message || "Order failed");
        }
      } else {
        setError("Stripe payment is not implemented yet");
      }
    } catch (error: unknown) {
      setError(
        axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message || "Something went wrong!"
          : error instanceof Error
            ? error.message
            : "Something went wrong!"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <Navbar />

      <div className="px-4 sm:px-8 md:px-12 lg:px-16">
        <div className="my-12">

          <div className="text-center mb-8">
            <h2 className="text-gray-500 text-xl">
              PLACE YOUR ORDER
            </h2>

            <p className="text-sm text-gray-600 mt-2">
              Enter your delivery details and complete your order.
            </p>
          </div>

          <form
            onSubmit={onSubmitHandler}
            className="flex flex-col gap-10 sm:flex-row sm:justify-between pt-6"
          >

            <div className="flex flex-col w-full gap-4 sm:w-1/2">

              <h3 className="text-xl text-gray-600 mb-2">
                DELIVERY INFORMATION
              </h3>

              {error && (
                <p className="text-red-600 text-sm">{error}</p>
              )}

              {success && (
                <p className="text-green-600 text-sm">{success}</p>
              )}

              <input
                required
                name="name"
                value={formData.name}
                onChange={onChangeHandler}
                placeholder="Full Name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />

              <input
                required
                type="email"
                name="email"
                value={formData.email}
                onChange={onChangeHandler}
                placeholder="Email Address"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />

              <textarea
                required
                name="address"
                value={formData.address}
                onChange={onChangeHandler}
                placeholder="Enter your complete delivery address"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />

              <input
                required
                type="tel"
                name="contact"
                value={formData.contact}
                onChange={onChangeHandler}
                placeholder="Contact Number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />

            </div>

            <div className="w-full sm:w-96 mt-8 sm:mt-0">

              <CartTotal />

              <div className="mt-12">

                <h3 className="text-xl text-gray-600 mb-4">
                  PAYMENT METHOD
                </h3>

                <select
                  value={method}
                  onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                    setMethod(e.target.value as "cod" | "stripe")
                  }
                  className="w-full px-2 text-sm border border-gray-300"
                >
                  <option value="cod">
                    Cash on Delivery
                  </option>

                  <option value="stripe" disabled>
                    Stripe
                  </option>
                </select>

                <div className="text-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-8 py-3 mt-8 text-sm text-white bg-black disabled:opacity-60"
                  >
                    {loading ? "PLACING ORDER..." : "PLACE ORDER"}
                  </button>
                </div>

              </div>
            </div>

          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default PlaceOrder;