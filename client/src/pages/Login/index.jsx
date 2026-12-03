import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import Cookies from "js-cookie"; // 1. Import Cookies
import { toast } from "react-toastify";

import AuthLayout from "../../components/auth/AuthLayout.jsx";
import {
  Field,
  PasswordField,
  GoogleButton,
  OrDivider,
  SubmitButton,
  Icon,
} from "../../components/auth/AuthParts.jsx";

const EMAIL_RE = /^\S+@\S+\.\S+$/;

const Login = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
      remember: true,
    },
  });

  const onSubmit = async (data) => {
    try {
      const API_URL =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

      const response = await axios.post(`${API_URL}/auth/login`, {
        email: data.email.trim().toLowerCase(),
        password: data.password,
      });

      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error("Invalid login response from server.");
      }

      // 2. Token ko Cookie mein save karein
      // Agar "Keep me logged in" checked hai to 7 din ke liye save karein, warna session cookie (browser band hone tak)
      const cookieOptions = {
        secure: window.location.protocol === "https:", // Production (HTTPS) mein secure
        sameSite: "Strict",
        ...(data.remember ? { expires: 7 } : {}),
      };

      Cookies.set("token", token, cookieOptions);

      // User info ko localStorage/sessionStorage mein rakh sakte hain
      const storage = data.remember ? localStorage : sessionStorage;
      storage.setItem("user", JSON.stringify(user));

      // Purane storage keys clean kar dein
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("quikservice-token");
      localStorage.removeItem("quikservice-token");

      toast.success("Login successful!");

      // Role-based redirect
      switch (user.role) {
        case "admin":
          navigate("/admin/dashboard");
          break;
        case "provider":
          navigate("/provider/dashboard");
          break;
        case "customer":
          navigate("/customer/dashboard");
          break;
        default:
          navigate("/");
      }
    } catch (error) {
      const status = error.response?.status;
      const message =
        error.response?.data?.message ||
        error.message ||
        "Login failed. Please try again.";

      if (status === 401) {
        setError("password", {
          type: "server",
          message: "Invalid email or password.",
        });
      }

      toast.error(message);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your bookings and jobs."
      footer={
        <>
          New to QuikService?{" "}
          <Link
            to="/signup"
            className="font-bold text-brand-700 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <GoogleButton label="Continue with Google" />
      <OrDivider />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
        <Field
          label="Email"
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email", {
            required: "Email is required.",
            pattern: {
              value: EMAIL_RE,
              message: "Enter a valid email address.",
            },
          })}
          icon={
            <Icon>
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </Icon>
          }
        />

        <PasswordField
          label="Password"
          id="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register("password", {
            required: "Password is required.",
          })}
          right={
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-brand-700 hover:underline"
            >
              Forgot password?
            </Link>
          }
        />

        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300 accent-brand-600"
            {...register("remember")}
          />
          Keep me logged in
        </label>

        <SubmitButton loading={isSubmitting} disabled={isSubmitting}>
          {isSubmitting ? "Logging in..." : "Login"}
        </SubmitButton>
      </form>
    </AuthLayout>
  );
};
export default Login;
