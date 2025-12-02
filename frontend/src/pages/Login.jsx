import React, { useState } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Loader2,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  KeyRound,
} from "lucide-react";

import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { useNavigate } from "react-router-dom";

import api from "../api/axios";
import googleImg from "../assets/google.png";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../utils/firebase";

// ------------------ TOAST ------------------
const Toast = ({ message, type, onClose }) => {
  if (!message) return null;

  const colors =
    type === "success"
      ? "bg-green-900/90 text-green-100 border-green-800"
      : type === "info"
      ? "bg-cyan-900/90 text-cyan-100 border-cyan-800"
      : "bg-red-900/90 text-red-100 border-red-800";

  const Icon = type === "success" ? CheckCircle : AlertCircle;

  return (
    <div
      className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-lg border shadow-xl backdrop-blur-sm ${colors}`}
    >
      <Icon size={20} />
      <span className="text-sm font-medium">{message}</span>
      <button
        onClick={onClose}
        className="ml-2 opacity-70 hover:opacity-100 text-lg"
      >
        ×
      </button>
    </div>
  );
};

// ------------------ INPUT ------------------
const InputField = ({
  id,
  type,
  placeholder,
  icon: Icon,
  value,
  onChange,
  isPass,
  showPass,
  togglePass,
}) => (
  <div className="relative w-full mb-4 group">
    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <Icon className="text-gray-500 group-focus-within:text-cyan-400 transition-colors w-5 h-5" />
    </div>

    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full pl-10 pr-10 py-3 border border-gray-800 rounded-lg 
                 bg-gray-950 text-gray-100 placeholder-gray-600
                 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 outline-none 
                 transition-all duration-200 text-sm"
    />

    {isPass && (
      <button
        type="button"
        className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-500 hover:text-gray-300 outline-none"
        onClick={togglePass}
      >
        {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    )}
  </div>
);

// ------------------ LOGIN MAIN ------------------
const Login = () => {
  // Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");

  // UI States
  const [step, setStep] = useState(1);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toastState, setToastState] = useState({ message: "", type: "" });

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const showToast = (message, type) => {
    setToastState({ message, type });
    setTimeout(() => setToastState({ message: "", type: "" }), 3000);
  };

  // ---------------- GOOGLE LOGIN ----------------
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);

      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const googleData = {
        firstname: user.displayName ? user.displayName.split(" ")[0] : "User",
        lastname: user.displayName ? user.displayName.split(" ")[1] || "" : "",
        email: user.email,
        avatar: user.photoURL,
      };

      const res = await api.post("/api/auth/google", googleData, {
        withCredentials: true,
      });

      dispatch(setUserData(res.data));
      setLoading(false);
      showToast("Logged in with Google!", "success");
      navigate("/");
    } catch (err) {
      setLoading(false);
      showToast("Google Login Failed", "error");
    }
  };

  // ---------------- RESEND OTP ----------------
  const handleResendOtp = async () => {
    try {
      await api.post("/api/auth/resend-otp", { email });
      showToast("New OTP sent to email.", "success");
    } catch {
      showToast("Failed to send OTP.", "error");
    }
  };

  // ---------------- LOGIN SUBMIT (STEP 1) ----------------
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password)
      return showToast("Please enter email and password", "error");

    try {
      setLoading(true);

      const result = await api.post(
        "/api/auth/login",
        { email, password },
        { withCredentials: true }
      );

      dispatch(setUserData(result.data));
      setLoading(false);
      showToast("Login Successfully", "success");
      navigate("/");
    } catch (error) {
      setLoading(false);

      if (error.response?.status === 403) {
        showToast("Account not verified. Sending OTP...", "info");
        await handleResendOtp();
        setStep(2);
        return;
      }

      showToast(error.response?.data?.message || "Login failed", "error");
    }
  };

  // ---------------- VERIFY OTP (STEP 2) ----------------
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (otp.length !== 6)
      return showToast("Enter valid 6-digit OTP", "error");

    try {
      setLoading(true);

      const result = await api.post(
        "/api/auth/verify-otp",
        { email, otp },
        { withCredentials: true }
      );

      dispatch(setUserData(result.data.user));
      setLoading(false);
      showToast("Email Verified & Logged In!", "success");
      navigate("/");
    } catch (error) {
      setLoading(false);
      showToast(error.response?.data?.message || "Verification Failed", "error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex justify-center items-center p-4 font-sans">
      <Toast
        message={toastState.message}
        type={toastState.type}
        onClose={() => setToastState({ message: "", type: "" })}
      />

      <div className="w-full max-w-[450px] bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden">

        {/* ---------------- HEADER ---------------- */}
        <div className="px-8 pt-10 pb-6 text-center">
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {step === 1 ? "Welcome Back" : "Verify Account"}
          </h1>

          <p className="text-gray-400 mt-2 text-[15px] leading-relaxed">
            {step === 1 ? (
              "Enter your credentials to access your account"
            ) : (
              <>
                Enter the OTP sent to{" "}
                <span className="text-cyan-400 font-semibold">{email}</span>
              </>
            )}
          </p>
        </div>

        {/* ---------------- BODY ---------------- */}
        <div className="px-8 pb-10">

          {/* ----------- LOGIN FORM ----------- */}
          {step === 1 && (
            <form
              onSubmit={handleLogin}
              className="space-y-2 animate-in fade-in duration-300"
            >
              <InputField
                id="email"
                type="text"
                placeholder="Email Address"
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              {/* PASSWORD */}
              <div className="relative">
                <InputField
                  id="password"
                  type={showPass ? "text" : "password"}
                  placeholder="Password"
                  icon={Lock}
                  value={password}
                  isPass
                  showPass={showPass}
                  togglePass={() => setShowPass(!showPass)}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <div className="absolute right-0 -bottom-5">
                  <span
                    className="text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer font-medium"
                    onClick={() => navigate("/forget-password")}
                  >
                    Forgot Password?
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white h-[50px] rounded-xl font-semibold shadow-lg shadow-cyan-900/40 flex justify-center items-center mt-8 transition active:scale-[0.98]"
              >
                {loading ? <Loader2 size={20} className="animate-spin" /> : "Login"}
              </button>

              {/* Divider */}
              <div className="relative my-6 py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-800"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="px-3 bg-gray-900 text-gray-500 tracking-wider">
                    Or continue with
                  </span>
                </div>
              </div>

              {/* GOOGLE LOGIN */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full h-[50px] bg-gray-800 border border-gray-700 rounded-xl flex items-center justify-center gap-3 hover:bg-gray-700"
              >
                <img src={googleImg} className="w-5 h-5" />
                <span className="text-gray-300">Sign in with Google</span>
              </button>

              <div className="text-center mt-6 text-gray-500 text-[15px]">
                Don’t have an account?{" "}
                <span
                  onClick={() => navigate("/signup")}
                  className="text-cyan-400 font-semibold cursor-pointer hover:text-cyan-300"
                >
                  Sign up
                </span>
              </div>
            </form>
          )}

          {/* ----------- OTP FORM ----------- */}
          {step === 2 && (
            <form
              onSubmit={handleVerifyOtp}
              className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500"
            >
              {/* INFO BOX */}
              <div className="bg-cyan-900/20 text-cyan-300 p-6 rounded-2xl text-center border border-cyan-500/20">
                <div className="w-12 h-12 bg-cyan-500/20 text-cyan-400 rounded-full flex items-center justify-center mx-auto mb-3">
                  <KeyRound size={24} />
                </div>
                <p className="text-sm font-medium text-cyan-200">
                  Identity Verification
                </p>
                <p className="text-xs text-cyan-400/70 mt-1">
                  Enter the OTP to verify your account
                </p>
              </div>

              {/* OTP INPUT */}
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                className="w-full py-4 text-center text-3xl font-bold tracking-[0.5em] 
                           bg-gray-950 border border-gray-800 rounded-xl text-gray-100
                           focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 outline-none"
                placeholder="000000"
              />

              {/* VERIFY */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white h-[50px] rounded-xl font-semibold shadow-lg shadow-cyan-900/40 flex justify-center items-center transition active:scale-[0.98]"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : "Verify & Login"}
              </button>

              <div className="flex justify-between items-center text-sm px-1 mt-2">
                <span
                  className="text-gray-400 hover:text-gray-200 cursor-pointer flex items-center gap-1"
                  onClick={() => setStep(1)}
                >
                  <ArrowLeft size={16} /> Back to Login
                </span>

                <span
                  onClick={handleResendOtp}
                  className="text-cyan-400 font-semibold hover:text-cyan-300 cursor-pointer"
                >
                  Resend OTP
                </span>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default Login;
