import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../../redux/hooks";
import type { FormEvent, ChangeEvent } from "react";
import type { UserInfo } from "../../redux/authSlice";
import { setUserInfo } from "../../redux/authSlice";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

interface RegisterResponse {
    success: boolean;
    userInfo: UserInfo;
    message?: string;
}

const Register = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [contact, setContact] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const onSubmitHandler = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await axios.post<RegisterResponse>(
                `${import.meta.env.VITE_BACKEND_URL}/api/user/register`,
                {
                    name,
                    email,
                    password,
                    contact,
                }
            );

            if (response.data.success) {
                const userInfo = response.data.userInfo;

                dispatch(setUserInfo(userInfo));

                navigate("/");
            } else {
                setError(response.data.message || "Registration failed!");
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
                    Register
                </h1>

                {error && (
                    <p className="text-red-600 mb-3">
                        {error}
                    </p>
                )}

                <form onSubmit={onSubmitHandler}>

                    <div className="mb-3">
                        <label className="block mb-2 font-light">
                            Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            placeholder="Enter your name"
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="block mb-2 font-light">
                            Email address
                        </label>

                        <input
                            type="email"
                            value={email}
                            placeholder="Enter email"
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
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
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="block mb-2 font-light">
                            Contact
                        </label>

                        <input
                            type="text"
                            value={contact}
                            placeholder="Enter contact number"
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setContact(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full px-4 py-2 mt-2 mb-3 text-white bg-black disabled:opacity-60"
                    >
                        {loading ? "Loading..." : "Register"}
                    </button>

                </form>

                <p>
                    Already have an account?
                    <Link
                        to="/login"
                        className="mx-2 text-blue-600"
                    >
                        Login
                    </Link>
                </p>

            </div>
            <Footer />
        </div>
    );
};

export default Register;