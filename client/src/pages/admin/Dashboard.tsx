import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useAppSelector } from "../../redux/hooks";

interface Summary {
    totalUsers: number;
    totalOrders: number;
    totalProducts: number;
}

interface ContactMessage {
    _id: string;
    userId: string;
    message: string;
    createdAt?: string;
}

const Dashboard = () => {
    const [summary, setSummary] = useState<Summary>({
        totalUsers: 0,
        totalOrders: 0,
        totalProducts: 0,
    });

    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const [messagesLoading, setMessagesLoading] = useState(true);

    const userInfo = useAppSelector((state) => state.auth.userInfo);

    const fetchSummary = async () => {
        const token = userInfo.token;

        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const response = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/user/admin/summary`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                const data = response.data.summary || response.data;

                setSummary({
                    totalUsers: data.totalUsers || 0,
                    totalOrders: data.totalOrders || 0,
                    totalProducts: data.totalProducts || 0,
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async () => {
        const token = userInfo.token;

        if (!token) {
            setMessagesLoading(false);
            return;
        }

        try {
            const response = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/contact/admin`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setMessages(response.data.messages || []);
            }
        } finally {
            setMessagesLoading(false);
        }
    };

    useEffect(() => {
        if (!userInfo.token) return;

        fetchSummary();
        fetchMessages();
    }, [userInfo.token]);

    const cards = [
        { title: "Total Users", value: summary.totalUsers },
        { title: "Total Orders", value: summary.totalOrders },
        { title: "Total Products", value: summary.totalProducts },
    ];

    return (
        <div className="w-full">
            <Navbar />

            <div className="px-4 sm:px-8 md:px-12 lg:px-16">
                <div className="my-12">
                    <div className="mb-8">
                        <h2 className="text-xl text-gray-700">
                            Dashboard Overview
                        </h2>
                        <p className="text-sm text-gray-500 mt-2">
                            Overview of your store activity.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {cards.map((card) => (
                            <div
                                key={card.title}
                                className="border border-gray-200 rounded p-6 bg-white"
                            >
                                <p className="text-sm text-gray-500">
                                    {card.title}
                                </p>

                                <p className="text-3xl font-medium mt-3 text-gray-800">
                                    {loading ? "Loading..." : card.value}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-14">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                            <div>
                                <h2 className="text-xl text-gray-700">
                                    Contact Messages
                                </h2>
                                <p className="text-sm text-gray-500 mt-2">
                                    Messages received from your customers.
                                </p>
                            </div>

                            <button
                                onClick={fetchMessages}
                                disabled={messagesLoading}
                                className="px-4 py-2 border border-gray-300 text-sm disabled:opacity-50"
                            >
                                {messagesLoading ? "Loading..." : "Refresh"}
                            </button>
                        </div>

                        {messagesLoading ? (
                            <p className="text-center py-10 text-gray-500 border border-gray-200">
                                Loading messages...
                            </p>
                        ) : messages.length === 0 ? (
                            <p className="text-center py-10 text-gray-500 border border-gray-200">
                                No contact messages found.
                            </p>
                        ) : (
                            <div className="space-y-4">
                                {messages.map((item) => (
                                    <div
                                        key={item._id}
                                        className="border border-gray-200 p-4 sm:p-6"
                                    >
                                        <div className="flex flex-col gap-3 mb-4">
                                            <p className="text-xs text-gray-500">
                                                User ID
                                            </p>
                                            <p className="text-sm text-gray-700 break-all">
                                                {item.userId}
                                            </p>
                                        </div>

                                        <div className="bg-gray-50 py-4">
                                            <p className="text-xs text-gray-500 mb-2">
                                                Message
                                            </p>
                                            <p className="text-sm text-gray-700 whitespace-pre-wrap break-words">
                                                {item.message}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Dashboard;