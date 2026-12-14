
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await api.post(
                "/auth/forgot-password",
                { email }
            );

            setSuccess(
                response.data.message ||
                "If an account exists with this email, a password reset link has been sent."
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to process your request. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 flex items-center justify-center p-4">

            <div className="w-full max-w-md">

                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mx-auto shadow-2xl">
                        <span className="text-white text-2xl font-bold">
                            $
                        </span>
                    </div>

                    <h1 className="text-3xl font-bold text-white mt-5">
                        Price<span className="text-indigo-400">Alert</span>
                    </h1>

                    <p className="text-slate-400 mt-2">
                        Smart price tracking made simple
                    </p>
                </div>

                <div className="bg-white rounded-3xl p-7 sm:p-9 shadow-2xl">

                    <h2 className="text-2xl font-bold text-slate-900">
                        Forgot Password?
                    </h2>

                    <p className="text-slate-500 mt-2 text-sm">
                        Enter your registered email address. If an account
                        exists, we'll send you a password reset link.
                    </p>

                    {error && (
                        <div className="mt-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mt-5 p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm">
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="mt-6 space-y-5">

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Email address
                            </label>

                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                required
                                className="w-full px-4 py-3.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold shadow-lg transition"
                        >
                            {loading ? "Sending..." : "Send Reset Link"}
                        </button>

                    </form>

                    <div className="text-center mt-7 pt-6 border-t border-slate-100">
                        <Link
                            to="/"
                            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                            Back to Login
                        </Link>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;