// --- SIGNUP COMPONENT WITH ROLE SELECTION ---
import React, { useState } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  Phone,
  Lock,
  User,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Loader2,
  GraduationCap, // Icon for Student
  Presentation   // Icon for Instructor
} from "lucide-react";
import google from '../assets/google.png'; // Restored your asset
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import api from "../api/axios";
import { setUserData } from "../redux/userSlice";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../utils/firebase";

// ------------------ TOAST ------------------
const Toast = ({ message, type, onClose }) => {
  if (!message) return null;

  const bg =
    type === "success"
      ? "bg-green-900/90 text-green-100 border-green-800"
      : "bg-red-900/90 text-red-100 border-red-800";

  const Icon = type === "success" ? CheckCircle : AlertCircle;

  return (
    <div
      className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-sm ${bg}`}
    >
      <Icon size={20} />
      <span className="text-sm font-medium">{message}</span>
      <button
        onClick={onClose}
        className="ml-2 opacity-70 hover:opacity-100 text-xl"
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
  togglePass
}) => (
  <div className="relative w-full group mb-4">
    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <Icon className="text-gray-500 group-focus-within:text-cyan-400 transition-colors w-5 h-5" />
    </div>

    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full pl-10 pr-12 py-3 border border-gray-800 rounded-xl 
                 bg-gray-950 text-gray-100 placeholder-gray-600
                 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 
                 outline-none transition-all duration-200 text-sm"
    />

    {isPass && (
      <button
        type="button"
        onClick={togglePass}
        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300"
      >
        {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    )}
  </div>
);

const Signup = () => {
  // ⭐ Added 'role' to state, defaulting to 'student'
  const [role, setRole] = useState("student"); 

  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: ""
  });

  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [toastState, setToastState] = useState({ message: "", type: "" });

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const showToast = (message, type) => {
    setToastState({ message, type });
    setTimeout(() => setToastState({ message: "", type: "" }), 3000);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  // GOOGLE SIGNUP
  const handleGoogleSignUp = async () => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const googleData = {
        firstname: user.displayName ? user.displayName.split(" ")[0] : "User",
        lastname: user.displayName ? user.displayName.split(" ")[1] || "" : "",
        email: user.email,
        avatar: user.photoURL,
        role: role // ⭐ Send selected role to backend
      };

      const res = await api.post("/api/auth/google", googleData, {
        withCredentials: true
      });

      dispatch(setUserData(res.data));
      setLoading(false);
      showToast(`Signed up as ${role} successfully!`, "success");
      navigate("/");
    } catch (error) {
      setLoading(false);
      showToast("Google Sign Up Failed", "error");
    }
  };

  // SIGNUP SUBMIT
  const handleSignUp = async () => {
    if (!formData.email || !formData.password)
      return showToast("Please fill all required fields", "error");

    if (formData.password !== formData.confirmPassword)
      return showToast("Passwords do not match", "error");

    try {
      setLoading(true);
      // ⭐ Send role along with formData
      const payload = { ...formData, role };
      
      await api.post("/api/auth/signup", payload, { withCredentials: true });

      setLoading(false);
      showToast("OTP sent to your email!", "success");
      setStep(2);
    } catch (error) {
      setLoading(false);
      showToast(error.response?.data?.message || "Signup Failed", "error");
    }
  };

  // VERIFY OTP
  const handleVerify = async () => {
    if (otp.length !== 6) return showToast("Enter 6-digit OTP", "error");

    try {
      setLoading(true);

      const result = await api.post(
        "/api/auth/verify-otp",
        { email: formData.email, otp },
        { withCredentials: true }
      );

      dispatch(setUserData(result.data.user));
      setLoading(false);
      showToast("Email Verified Successfully!", "success");
      navigate("/");
    } catch (error) {
      setLoading(false);
      showToast(error.response?.data?.message || "Verification Failed", "error");
    }
  };

  // RESEND
  const handleResendOtp = async () => {
    try {
      await api.post("/api/auth/resend-otp", { email: formData.email });
      showToast("New OTP Sent!", "success");
    } catch (error) {
      showToast("Failed to resend OTP", "error");
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-950 flex justify-center items-center p-4 text-gray-100 font-sans">

      {/* Toast */}
      <Toast
        message={toastState.message}
        type={toastState.type}
        onClose={() => setToastState({ message: "", type: "" })}
      />

      <div className="w-full max-w-[480px] bg-gray-900 rounded-2xl shadow-2xl border border-gray-800 overflow-hidden">

        {/* HEADER */}
        <div className="px-8 pt-10 pb-6 text-center">
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {step === 1 ? "Create Account" : "Check your email"}
          </h1>
          <p className="text-gray-400 mt-2 text-[15px] leading-relaxed">
            {step === 1 ? (
              "Join us today! Select your role and enter details."
            ) : (
              <>
                A 6-digit code was sent to{" "}
                <span className="text-cyan-400 font-semibold">
                  {formData.email}
                </span>
              </>
            )}
          </p>
        </div>

        {/* BODY */}
        <div className="px-8 pb-10">

          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-2">

              {/* ⭐ ROLE SELECTION BUTTONS ⭐ */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <button
                  onClick={() => setRole("student")}
                  className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all duration-200
                    ${role === "student" 
                      ? "bg-cyan-900/30 border-cyan-500 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]" 
                      : "bg-gray-950 border-gray-800 text-gray-500 hover:bg-gray-900 hover:border-gray-700"}`}
                >
                  <GraduationCap size={24} />
                  <span className="text-sm font-semibold">Student</span>
                </button>

                <button
                  onClick={() => setRole("instructor")}
                  className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all duration-200
                    ${role === "instructor" 
                      ? "bg-cyan-900/30 border-cyan-500 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]" 
                      : "bg-gray-950 border-gray-800 text-gray-500 hover:bg-gray-900 hover:border-gray-700"}`}
                >
                  <Presentation size={24} />
                  <span className="text-sm font-semibold">Instructor</span>
                </button>
              </div>

              <div className="flex gap-3">
                <InputField
                  id="firstname"
                  type="text"
                  placeholder="First Name"
                  icon={User}
                  value={formData.firstname}
                  onChange={handleChange}
                />
                <InputField
                  id="lastname"
                  type="text"
                  placeholder="Last Name"
                  icon={User}
                  value={formData.lastname}
                  onChange={handleChange}
                />
              </div>

              <InputField
                id="email"
                type="email"
                placeholder="Email Address"
                icon={Mail}
                value={formData.email}
                onChange={handleChange}
              />

              <InputField
                id="phoneNumber"
                type="tel"
                placeholder="Phone Number"
                icon={Phone}
                value={formData.phoneNumber}
                onChange={handleChange}
              />

              <InputField
                id="password"
                type={showPass ? "text" : "password"}
                placeholder="Create Password"
                icon={Lock}
                value={formData.password}
                onChange={handleChange}
                isPass
                showPass={showPass}
                togglePass={() => setShowPass(!showPass)}
              />

              <InputField
                id="confirmPassword"
                type="password"
                placeholder="Confirm Password"
                icon={Lock}
                value={formData.confirmPassword}
                onChange={handleChange}
              />

              <button
                onClick={handleSignUp}
                disabled={loading}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white h-[50px] rounded-xl 
                font-semibold shadow-lg shadow-cyan-900/40 flex justify-center items-center mt-4 transition active:scale-[0.98]"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : `Create ${role === 'student' ? 'Student' : 'Instructor'} Account`}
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

              {/* GOOGLE */}
              <button
                onClick={handleGoogleSignUp}
                className="w-full h-[50px] bg-gray-800 border border-gray-700 rounded-xl flex items-center justify-center gap-3 hover:bg-gray-700"
              >
                <img src={google} className="w-5 h-5" alt="google" />
                <span className="text-gray-300">Sign up with Google</span>
              </button>

              <p className="text-center mt-5 text-sm text-gray-400">
                Already have an account?{" "}
                <span
                  onClick={() => navigate("/login")}
                  className="text-cyan-400 font-semibold cursor-pointer hover:text-cyan-300"
                >
                  Log in
                </span>
              </p>

            </div>
          )}

          {/* ---------------- STEP 2 (OTP SCREEN) ---------------- */}
          {step === 2 && (
            <div className="flex flex-col gap-6">

              <div className="bg-cyan-900/20 p-6 text-center rounded-2xl border border-cyan-500/20">
                <Mail size={24} className="text-cyan-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-cyan-300">
                  Verification code sent
                </p>
                <p className="text-xs text-cyan-400/70 mt-1">
                  Check your inbox / spam
                </p>
              </div>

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

              <button
                onClick={handleVerify}
                disabled={loading}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white h-[50px] rounded-xl 
                font-semibold shadow-lg shadow-cyan-900/30 flex justify-center items-center transition active:scale-[0.98]"
              >
                {loading ? <Loader2 size={20} className="animate-spin" /> : "Verify Email"}
              </button>

              <div className="flex justify-between items-center text-sm mt-1">
                <button onClick={() => setStep(1)} className="text-gray-400 hover:text-gray-200 flex items-center gap-1">
                  <ArrowLeft size={16} /> Back
                </button>

                <button onClick={handleResendOtp} className="text-cyan-400 font-semibold hover:text-cyan-300">
                  Resend Code
                </button>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Signup;