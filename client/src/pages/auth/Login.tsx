import axios from "axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { useNavigate, Link } from "react-router-dom";
import type { FormEvent } from "react";
import type { UserInfo } from "../../redux/authSlice";

import { setUserInfo } from "../../redux/authSlice";
import { fetchCart } from "../../redux/cartSlice";
import { fetchOrders } from "../../redux/orderSlice";

interface LoginResponse {
    success: boolean;
    userInfo: UserInfo;
    message?: string;
}

const Login = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const userInfo = useAppSelector((state) => state.auth.userInfo);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (userInfo.token) {
            if (userInfo.role === "admin") {
                navigate("/admin");
            } else {
                navigate("/");
            }
        }
    }, [userInfo.token, userInfo.role, navigate]);

    const onSubmitHandler = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await axios.post<LoginResponse>(
                `${import.meta.env.VITE_BACKEND_URL}/api/user/login`,
                {
                    email,
                    password,
                }
            );

            if (response.data.success) {
                const userInfo = response.data.userInfo;

                dispatch(setUserInfo(userInfo));

                dispatch(fetchCart(userInfo.token));

                dispatch(fetchOrders({
                    token: userInfo.token,
                    userId: userInfo.userId
                }));

                if (userInfo.role === "admin") {
                    navigate("/admin");
                } else {
                    navigate("/");
                }
            } else {
                setError(response.data.message || "Login failed!");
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
            <div className="w-full max-w-2xl mx-auto mt-10 px-4">
                <h1 className="text-4xl mb-4">
                    Login
                </h1>

                {error && (
                    <p className="text-red-600 mb-3">
                        {error}
                    </p>
                )}

                <form onSubmit={onSubmitHandler}>

                    <div className="mb-3">
                        <label className="block mb-2 font-light">
                            Email address
                        </label>

                        <input
                            type="email"
                            value={email}
                            placeholder="Enter email"
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="block mb-2 font-light">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            placeholder="Enter password"
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full px-4 py-2 mt-2 mb-3 text-white bg-black disabled:opacity-60"
                    >
                        {loading ? "Loading..." : "Login"}
                    </button>

                </form>

                <p>
                    New User?
                    <Link
                        to="/register"
                        className="mx-2 text-blue-600"
                    >
                        Register
                    </Link>
                </p>

            </div>
            <Footer />
        </div>
    );
};

export default Login;