import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useAppSelector } from "../../redux/hooks";

interface OrderItem {
    name: string;
    quantity: number;
    size: string;
}

interface Order {
    _id: string;
    items: OrderItem[];
    address: {
        name?: string;
        email?: string;
        address?: string;
        contact?: string;
    };
    amount: number;
    paymentMethod: string;
    payment: boolean;
    paymentStatus: "Pending" | "Paid";
    status:
    | "Order Placed"
    | "Packing"
    | "Shipped"
    | "Out for Delivery"
    | "Delivered";
    date: number;
}

const orderStatuses = [
    "Order Placed",
    "Packing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
] as const;

const Orders = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [updating, setUpdating] = useState(false);

    const userInfo = useAppSelector((state) => state.auth.userInfo);

    const fetchOrders = async () => {
        const token = userInfo.token;

        if (!token) {
            setLoading(false);
            return;
        }

        setError("");

        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/order/list`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setOrders([...response.data.orders].reverse());
            } else {
                setError(response.data.message || "Failed to fetch orders");
            }
        } catch (error: unknown) {
            setError(
                axios.isAxiosError<{ message?: string }>(error)
                    ? error.response?.data?.message || "Failed to fetch orders"
                    : error instanceof Error
                        ? error.message
                        : "Something went wrong!"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!userInfo.token) return;

        fetchOrders();
    }, [userInfo.token]);

    const updateOrderStatus = async (
        orderId: string,
        status: string
    ) => {
        const token = userInfo.token;
        if (!token) return;

        setError("");
        setSuccess("");
        setUpdating(true);

        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/order/status`,
                { orderId, status },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setSuccess("Order status updated successfully.");
                await fetchOrders();
            } else {
                setError(response.data.message || "Failed to update order status");
            }
        } catch (error: unknown) {
            setError(
                axios.isAxiosError<{ message?: string }>(error)
                    ? error.response?.data?.message || "Failed to update order status"
                    : "Something went wrong!"
            );
        } finally {
            setUpdating(false);
        }
    };

    const updatePaymentStatus = async (
        orderId: string,
        paymentStatus: "Pending" | "Paid"
    ) => {
        const token = userInfo.token;
        if (!token) return;

        setError("");
        setSuccess("");
        setUpdating(true);

        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/order/payment-status`,
                { orderId, paymentStatus },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setSuccess("Payment status updated successfully.");
                await fetchOrders();
            } else {
                setError(response.data.message || "Failed to update payment status");
            }
        } catch (error: unknown) {
            setError(
                axios.isAxiosError<{ message?: string }>(error)
                    ? error.response?.data?.message || "Failed to update payment status"
                    : "Something went wrong!"
            );
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div className="w-full">
            <Navbar />

            <div className="px-4 sm:px-8 md:px-12 lg:px-16">
                <div className="my-12">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
                        <div>
                            <h2 className="text-xl text-gray-700">
                                Order Management
                            </h2>
                            <p className="text-sm text-gray-500 mt-2">
                                View and manage customer orders.
                            </p>
                        </div>

                        <button
                            onClick={fetchOrders}
                            className="px-4 py-2 border border-gray-300 text-sm"
                        >
                            Refresh
                        </button>
                    </div>

                    {error && (
                        <p className="text-red-600 text-sm mb-4">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p className="text-green-600 text-sm mb-4">
                            {success}
                        </p>
                    )}

                    {loading ? (
                        <p className="text-center py-10 text-gray-500">
                            Loading orders...
                        </p>
                    ) : orders.length === 0 ? (
                        <p className="text-center py-10 text-gray-500 border border-gray-200">
                            No orders found.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {orders.map((order) => (
                                <div
                                    key={order._id}
                                    className="border border-gray-200 p-4 sm:p-6"
                                >
                                    <div className="flex flex-col lg:flex-row lg:justify-between gap-5">
                                        <div className="flex-1">
                                            <p className="text-xs text-gray-500 mb-3">
                                                Order ID: {order._id}
                                            </p>

                                            <div className="mb-4">
                                                {order.items.map((item, index) => (
                                                    <p key={index} className="text-sm py-1">
                                                        {item.name} × {item.quantity}
                                                        <span className="text-gray-500 ml-2">
                                                            Size: {item.size}
                                                        </span>
                                                    </p>
                                                ))}
                                            </div>

                                            <div className="text-sm text-gray-600 space-y-1">
                                                <p className="font-medium text-gray-800">
                                                    {order.address?.name}
                                                </p>
                                                <p>{order.address?.email}</p>
                                                <p>{order.address?.address}</p>
                                                <p>{order.address?.contact}</p>
                                            </div>
                                        </div>

                                        <div className="lg:w-48 text-sm space-y-2">
                                            <p>
                                                <span className="text-gray-500">Items:</span>{" "}
                                                {order.items.length}
                                            </p>

                                            <p>
                                                <span className="text-gray-500">Method:</span>{" "}
                                                {order.paymentMethod}
                                            </p>

                                            <p>
                                                <span className="text-gray-500">Date:</span>{" "}
                                                {new Date(order.date).toLocaleDateString()}
                                            </p>

                                            <p className="font-medium text-base">
                                                ₹{order.amount}
                                            </p>
                                        </div>

                                        <div className="lg:w-52 space-y-4">
                                            <div>
                                                <label className="block text-xs text-gray-500 mb-2">
                                                    Payment Status
                                                </label>

                                                <select
                                                    disabled={updating}
                                                    value={
                                                        order.paymentStatus ||
                                                        (order.payment ? "Paid" : "Pending")
                                                    }
                                                    onChange={(e) =>
                                                        updatePaymentStatus(
                                                            order._id,
                                                            e.target.value as "Pending" | "Paid"
                                                        )
                                                    }
                                                    className="w-full border border-gray-300 px-2 text-sm"

                                                >
                                                    <option value="Pending">Pending</option>
                                                    <option value="Paid">Paid</option>
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-xs text-gray-500 mb-2">
                                                    Order Status
                                                </label>

                                                <select
                                                    disabled={updating}
                                                    value={order.status}
                                                    onChange={(e) =>
                                                        updateOrderStatus(
                                                            order._id,
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-full border border-gray-300 px-2 text-sm"
                                                >
                                                    {orderStatuses.map((status) => (
                                                        <option key={status} value={status}>
                                                            {status}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Orders;