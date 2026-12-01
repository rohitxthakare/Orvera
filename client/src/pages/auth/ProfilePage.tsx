import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { useNavigate } from "react-router-dom";
import { setUserInfo } from "../../redux/authSlice";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import type { FormEvent, ChangeEvent } from "react";

const ProfilePage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const userInfo = useAppSelector((state) => state.auth.userInfo);

  const [address, setAddress] = useState(userInfo.address || "");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setAddress(userInfo.address || "");
  }, [userInfo.address]);

  const handleUpdateAddress = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!userInfo.token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.put<{ success: boolean; message?: string }>(
        `${import.meta.env.VITE_BACKEND_URL}/api/user/address`,
        { address },
        {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        }
      );

      dispatch(
        setUserInfo({
          ...userInfo,
          address,
        })
      );

      setSuccess(response.data.message || "Address updated successfully!");
    } catch (error: unknown) {
      setError(
        axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message || "Failed to update address!"
          : error instanceof Error
            ? error.message
            : "Failed to update address!"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!userInfo.token) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex flex-1 justify-center mt-20 text-gray-600">
          No user data available.
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="w-full">
      <Navbar />

      <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded shadow-md space-y-8">

        <h2 className="text-2xl text-gray-700 mb-4">
          My Profile
        </h2>

        <div className="space-y-4">

          <div>
            <label className="block text-gray-600">
              Name
            </label>
            <div className="w-full p-2 border border-gray-300 rounded bg-gray-50 text-gray-700">
              {userInfo.name || "Not available"}
            </div>
          </div>

          <div>
            <label className="block text-gray-600">
              Email
            </label>
            <div className="w-full p-2 border border-gray-300 rounded bg-gray-50 text-gray-700">
              {userInfo.email || "Not available"}
            </div>
          </div>

          <div>
            <label className="block text-gray-600">
              Contact
            </label>
            <div className="w-full p-2 border border-gray-300 rounded bg-gray-50 text-gray-700">
              {userInfo.contact || "Not available"}
            </div>
          </div>

          <div>
            <label className="block text-gray-600">
              Role
            </label>
            <div className="w-full p-2 border border-gray-300 rounded bg-gray-50 text-gray-700 capitalize">
              {userInfo.role || "User"}
            </div>
          </div>

        </div>

        <div>
          <h3 className="text-xl text-gray-700 mt-8 mb-4">
            My Address
          </h3>

          {error && (
            <p className="text-red-600 text-sm mb-3">{error}</p>
          )}

          {success && (
            <p className="text-green-600 text-sm mb-3">{success}</p>
          )}

          <form onSubmit={handleUpdateAddress} className="space-y-4">

            <div>
              <label className="block text-gray-600">
                Delivery Address
              </label>

              <textarea
                value={address}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setAddress(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded"
                placeholder="Enter your delivery address"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 mt-2 text-white bg-black disabled:opacity-60"            >
              {loading ? "Loading..." : "Update Address"}
            </button>

          </form>
        </div>

      </div>

      <Footer />
    </div>
  );
};

export default ProfilePage;