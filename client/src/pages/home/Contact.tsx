import { useState } from "react";
import { Link } from "react-router-dom";
import { useAppSelector } from "../../redux/hooks";
import type { FormEvent } from "react";
import axios from "axios";

interface ContactResponse {
  success: boolean;
  message?: string;
}

const Contact = () => {
  const userInfo = useAppSelector((state) => state.auth.userInfo);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [responseMessage, setResponseMessage] = useState("");
  const [error, setError] = useState(false);

  const onSubmitHandler = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setResponseMessage("");
    setError(false);
    setLoading(true);

    try {
      const response = await axios.post<ContactResponse>(
        `${import.meta.env.VITE_BACKEND_URL}/api/contact`,
        { message },
        {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        }
      );

      if (response.data.success) {
        setMessage("");
        setResponseMessage("Your message has been sent successfully!");
      }
    } catch (err: unknown) {
      setError(true);

      setResponseMessage(
        axios.isAxiosError<{ message?: string }>(err)
          ? err.response?.data?.message || "Something went wrong. Please try again."
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full my-12 text-center">
      <h2 className="text-2xl font-medium text-gray-800">Contact Us</h2>

      <p className="text-sm text-gray-500 mt-2 mb-6">
        Have a question? Send us a message.
      </p>

      {userInfo.token ? (
        <form onSubmit={onSubmitHandler} className="max-w-xl mx-auto px-3">
          <textarea
            value={message}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setMessage(e.target.value)
            }
            placeholder="Write your message here..."
            required
            className="w-full border border-gray-300 rounded-md p-3"
          />

          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 mt-2 text-white bg-black disabled:opacity-60"
          >
            {loading ? "Loading..." : "Send Message"}
          </button>

          {responseMessage && (
            <p
              className={`mt-3 text-sm ${error ? "text-red-600" : ""
                }`}
            >
              {responseMessage}
            </p>
          )}
        </form>
      ) : (
        <div>
          <p className="text-sm text-gray-600">
            Please login to send us a message.
          </p>

          <Link
            to="/login"
            className="inline-block px-4 py-2 mt-2 text-white bg-black"
          >
            Login
          </Link>
        </div>
      )}
    </div>
  );
};

export default Contact;