import { useState } from "react";
import { Navigate } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";
import api from "../api/axios";
import GoogleAuthButton from "../components/auth/GoogleAuthButton";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { firebaseAuth, googleProvider, isFirebaseConfigured } from "../lib/firebase";

const getRequestErrorMessage = (error, fallbackMessage) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.code === "ERR_NETWORK") {
    return "Cannot reach the server. Make sure the backend is running on port 5000 and try again.";
  }

  return error.message || fallbackMessage;
};

const initialLoginForm = {
  email: "",
  password: ""
};

const initialRegisterForm = {
  name: "",
  email: "",
  password: ""
};

function LoginRegisterPage() {
  const { user, login } = useAuth();
  const { showToast } = useToast();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [loginForm, setLoginForm] = useState(initialLoginForm);
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleGoogleSignIn = async () => {
    if (!firebaseAuth || !googleProvider) {
      const message = "Firebase Google sign-in is not configured yet.";
      setError(message);
      showToast({
        title: "Google sign-in unavailable",
        message,
        tone: "error"
      });
      return;
    }

    try {
      setLoading(true);
      setError("");
      const result = await signInWithPopup(firebaseAuth, googleProvider);
      const idToken = await result.user.getIdToken();
      const { data } = await api.post("/auth/google", { idToken });
      login(data.data);
      showToast({
        title: "Welcome back",
        message: "You have signed in with Google successfully.",
        tone: "success"
      });
    } catch (err) {
      const message = getRequestErrorMessage(err, "Google login failed");
      setError(message);
      showToast({
        title: "Google sign-in failed",
        message,
        tone: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data } = await api.post("/auth/login", loginForm);
      login(data.data);
      showToast({
        title: "Login successful",
        message: "You are now signed in.",
        tone: "success"
      });
    } catch (err) {
      setError(getRequestErrorMessage(err, "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data } = await api.post("/auth/signup", registerForm);
      login(data.data);
      showToast({
        title: "Account created",
        message: "Your account is ready to use.",
        tone: "success"
      });
    } catch (err) {
      setError(getRequestErrorMessage(err, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded-[2rem] bg-slate-900 p-8 text-white shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">
          Account Access
        </p>
        <h1 className="mt-4 text-4xl font-bold">Welcome back to ShopVerse.</h1>
        <p className="mt-4 text-sm leading-7 text-slate-300">
          Sign in to manage your cart and orders, or create an account to start
          shopping through the connected e-commerce APIs.
        </p>
      </div>

      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
        <div className="mb-6 flex rounded-full bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setIsLoginMode(true)}
            className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition ${
              isLoginMode ? "bg-white text-slate-900 shadow" : "text-slate-500"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setIsLoginMode(false)}
            className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition ${
              !isLoginMode ? "bg-white text-slate-900 shadow" : "text-slate-500"
            }`}
          >
            Register
          </button>
        </div>

        {error ? (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        ) : null}

        <div className="mb-6 space-y-4">
          <GoogleAuthButton
            onClick={handleGoogleSignIn}
            disabled={loading}
            missingConfig={!isFirebaseConfigured}
          />
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">
              Or continue with email
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>
        </div>

        {isLoginMode ? (
          <form className="space-y-4" onSubmit={handleLoginSubmit}>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Email
              </span>
              <input
                type="email"
                value={loginForm.email}
                onChange={(event) =>
                  setLoginForm((prev) => ({ ...prev, email: event.target.value }))
                }
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-500"
                placeholder="you@example.com"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </span>
              <input
                type="password"
                value={loginForm.password}
                onChange={(event) =>
                  setLoginForm((prev) => ({
                    ...prev,
                    password: event.target.value
                  }))
                }
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-500"
                placeholder="Enter your password"
                required
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={handleRegisterSubmit}>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Name
              </span>
              <input
                type="text"
                value={registerForm.name}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, name: event.target.value }))
                }
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-500"
                placeholder="Your full name"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Email
              </span>
              <input
                type="email"
                value={registerForm.email}
                onChange={(event) =>
                  setRegisterForm((prev) => ({ ...prev, email: event.target.value }))
                }
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-500"
                placeholder="you@example.com"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </span>
              <input
                type="password"
                value={registerForm.password}
                onChange={(event) =>
                  setRegisterForm((prev) => ({
                    ...prev,
                    password: event.target.value
                  }))
                }
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-500"
                placeholder="Create a password"
                required
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Register"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export default LoginRegisterPage;
