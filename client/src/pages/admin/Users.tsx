import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useAppSelector } from "../../redux/hooks";

interface User {
    _id: string;
    name: string;
    email: string;
    contact: string;
    role: string;
    isBlocked: boolean;
}

const Users = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const userInfo = useAppSelector((state) => state.auth.userInfo);

    const fetchUsers = async () => {
        const token = userInfo.token;

        if (!token) {
            setLoading(false);
            return;
        }

        setError("");

        try {
            const response = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/user/all`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setUsers(response.data.users);
            } else {
                setError(response.data.message || "Failed to fetch users");
            }
        } catch (error: unknown) {
            setError(
                axios.isAxiosError<{ message?: string }>(error)
                    ? error.response?.data?.message || "Failed to fetch users"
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

        fetchUsers();
    }, [userInfo.token]);

    const handleBlock = async () => {
        if (!selectedUser) return;

        setError("");
        setSuccess("");

        const token = userInfo.token;

        if (!token) {
            setError("Please login as admin");
            return;
        }

        try {
            setUpdating(true);

            const response = await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/user/block`,
                {
                    userId: selectedUser._id,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success) {
                setSuccess(
                    response.data.message || "User status updated successfully."
                );

                setUsers((prev) =>
                    prev.map((user) =>
                        user._id === selectedUser._id
                            ? {
                                ...user,
                                isBlocked:
                                    response.data.user?.isBlocked ??
                                    !user.isBlocked,
                            }
                            : user
                    )
                );

                setSelectedUser(null);
            } else {
                setError(response.data.message || "Failed to update user status");
            }
        } catch (error: unknown) {
            setError(
                axios.isAxiosError<{ message?: string }>(error)
                    ? error.response?.data?.message || "Failed to update user status"
                    : error instanceof Error
                        ? error.message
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
                                User Management
                            </h2>
                            <p className="text-sm text-gray-500 mt-2">
                                Manage registered customer accounts.
                            </p>
                        </div>

                        <button
                            onClick={fetchUsers}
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
                            Loading users...
                        </p>
                    ) : users.length === 0 ? (
                        <p className="text-center py-10 text-gray-500 border border-gray-200">
                            No users found.
                        </p>
                    ) : (
                        <div className="overflow-x-auto border border-gray-200">
                            <table className="min-w-[750px] w-full text-sm text-left">
                                <thead className="bg-gray-50 border-b">
                                    <tr>
                                        <th className="px-4 py-3">#</th>
                                        <th className="px-4 py-3">Name</th>
                                        <th className="px-4 py-3">Email</th>
                                        <th className="px-4 py-3">Contact</th>
                                        <th className="px-4 py-3">Role</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {users.map((user, index) => (
                                        <tr
                                            key={user._id}
                                            className="border-b hover:bg-gray-50"
                                        >
                                            <td className="px-4 py-3">{index + 1}</td>
                                            <td className="px-4 py-3">{user.name}</td>
                                            <td className="px-4 py-3">{user.email}</td>
                                            <td className="px-4 py-3">{user.contact}</td>
                                            <td className="px-4 py-3 capitalize">
                                                {user.role}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={
                                                        user.isBlocked
                                                            ? "text-red-600"
                                                            : "text-green-600"
                                                    }
                                                >
                                                    {user.isBlocked ? "Blocked" : "Active"}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                {user.role === "admin" ? (
                                                    <span className="text-gray-400">
                                                        Admin
                                                    </span>
                                                ) : (
                                                    <button
                                                        onClick={() => setSelectedUser(user)}
                                                        className="px-2 py-1 border border-gray-300"
                                                    >
                                                        {user.isBlocked ? "Unblock" : "Block"}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {selectedUser && (
                        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                            <div className="bg-white w-full max-w-sm p-6">
                                <h3 className="text-lg font-medium mb-3">
                                    {selectedUser.isBlocked ? "Unblock User" : "Block User"}
                                </h3>

                                <p className="text-sm text-gray-600">
                                    Are you sure you want to{" "}
                                    {selectedUser.isBlocked ? "unblock" : "block"}{" "}
                                    <span className="font-medium text-gray-800">
                                        {selectedUser.name}
                                    </span>
                                    ?
                                </p>

                                <div className="flex justify-end gap-3 mt-6">
                                    <button
                                        onClick={() => setSelectedUser(null)}
                                        disabled={updating}
                                        className="px-4 py-2 border border-gray-300 text-sm"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        onClick={handleBlock}
                                        disabled={updating}
                                        className="px-4 py-2 bg-black text-white text-sm disabled:opacity-50"
                                    >
                                        {updating
                                            ? "Please wait..."
                                            : selectedUser.isBlocked
                                                ? "Unblock"
                                                : "Block"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Users;