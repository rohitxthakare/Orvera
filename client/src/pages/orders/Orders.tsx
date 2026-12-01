import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

interface OrderItem {
  _id: string;
  name: string;
  image: string[];
  price: number;
  quantity: number;
  size: string;
}

interface Order {
  items: OrderItem[];
  date: number | string;
  paymentMethod: string;
  paymentStatus: string;
  amount: number;
  status: string;
}

interface OrdersResponse {
  success: boolean;
  orders: Order[];
  message?: string;
}

const Orders = () => {
  const userInfo = useAppSelector((state) => state.auth.userInfo);
  const currency = useAppSelector((state) => state.cart.currency);

  const [orderData, setOrderData] = useState<Order[]>([]);

  const loadOrderData = async () => {
    if (!userInfo.token || !userInfo.userId) return;

    try {
      const response = await axios.post<OrdersResponse>(
        `${import.meta.env.VITE_BACKEND_URL}/api/order/userorders`,
        { userId: userInfo.userId },
        {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        }
      );

      if (response.data.success) {
        setOrderData([...response.data.orders].reverse());
      }
    } catch (error: unknown) {
      console.error("Failed to load orders:", error);
    }
  };

  useEffect(() => {
    loadOrderData();
  }, [userInfo.token, userInfo.userId]);

  return (
    <div className="w-full">
      <Navbar />

      <div className="px-4 sm:px-8 md:px-12 lg:px-16">

        <div className="my-12">

          <div className="text-center mb-8">
            <h2 className="text-gray-500 text-xl">
              YOUR ORDERS
            </h2>

            <p className="text-sm text-gray-600 mt-2">
              View your orders and check their current status.
            </p>
          </div>

          {orderData.length > 0 ? (
            <div className="max-w-5xl mx-auto">
              {orderData.map((order, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-6 py-6 text-gray-700 border-b md:flex-row md:justify-between"
                >

                  <div className="flex-1 flex flex-col gap-4 text-sm">

                    {order.items.map((item, i) => (
                      <div key={i} className="flex items-start gap-6">

                        <img
                          className="w-20 sm:w-24 rounded-md object-cover"
                          src={item.image[0]}
                          alt={item.name}
                        />

                        <div>
                          <p className="">
                            {item.name}
                          </p>

                          <div className="flex flex-wrap items-center gap-3 mt-1 text-gray-700">
                            <p>
                              {currency}{item.price}
                            </p>

                            <p>Qty: {item.quantity}</p>

                            <p>Size: {item.size}</p>
                          </div>
                        </div>

                      </div>
                    ))}

                    <div className="flex flex-col gap-1 text-sm mt-2">

                      <p>
                        Date:{" "}
                        <span className="text-gray-400">
                          {new Date(order.date).toDateString()}
                        </span>
                      </p>

                      <p>
                        Payment Method:{" "}
                        <span className="text-gray-400">
                          {order.paymentMethod}
                        </span>
                      </p>

                      <p>
                        Payment Status:{" "}
                        <span className="text-gray-400">
                          {order.paymentStatus}
                        </span>
                      </p>

                      <p>
                        Total Payment:{" "}
                        <span className="text-gray-400">
                          {currency} {order.amount}
                        </span>
                      </p>

                    </div>
                  </div>

                  <div className="flex items-center justify-start md:justify-end">
                    <p>
                      <span className="text-gray-500">
                        Current Status:
                      </span>{" "}
                      <span className="text-green-600">
                        {order.status}
                      </span>
                    </p>
                  </div>

                </div>
              ))}

            </div>
          ) : (
            <p className="py-10 text-center text-gray-500">
              No orders found.
            </p>
          )}

        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Orders;