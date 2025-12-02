import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import { 
  Menu, X, User, LogOut, ChevronDown, 
  LayoutDashboard, GraduationCap, ShoppingBag, ShieldCheck, ShoppingCart 
} from "lucide-react";

import { logoutUser } from "../redux/userSlice";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { userData } = useSelector((state) => state.user);
  const { cartItems } = useSelector((state) => state.cart);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProfileDropdownOpen(false);
  }, [location]);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/login");
  };

  const handleCategoryClick = (e) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);

    if (location.pathname === "/") {
      const section = document.getElementById("categories-section");
      if (section) section.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/");
      setTimeout(() => {
        const section = document.getElementById("categories-section");
        if (section) section.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "All Tests", path: "/mocktests" },
    { name: "Grand Tests", path: "/mocktests?filter=grand" },
  ];

  const firstName = userData?.firstname || "User";
  const userInitial = firstName.charAt(0).toUpperCase();
  const profilePic = userData?.profilePicture;
  const role = userData?.role || "student";

  // DASHBOARD LOGIC
  let dashboardPath = "/student-dashboard";
  let showDashboardBtn = false;
  let dashboardLabel = "Dashboard";

  if (role === "admin") {
    dashboardPath = "/admin";
    showDashboardBtn = true;
    dashboardLabel = "Admin Panel";
  } else if (role === "instructor") {
    dashboardPath = "/instructor-dashboard";
    showDashboardBtn = true;
    dashboardLabel = "Instructor Panel";
  } else {
    dashboardPath = "/student-dashboard";
    const hasPurchased =
      (userData?.purchasedTests?.length > 0) ||
      (userData?.enrolledMockTests?.length > 0);
    showDashboardBtn = hasPurchased;
    dashboardLabel = "My Dashboard";
  }

  return (
    <nav
      className={`fixed w-full z-50 transition-all duration-300 ${
        scrolled
          ? "bg-gray-950/90 backdrop-blur-md border-b border-gray-800 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">

          {/* LOGO */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-gradient-to-tr from-cyan-500 to-blue-600 p-2 rounded-lg group-hover:scale-110 transition-transform">
              <GraduationCap className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              ExamMaster
            </span>
          </Link>

          {/* DESKTOP LINKS */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-sm font-medium transition-colors hover:text-cyan-400 ${
                  location.pathname === link.path
                    ? "text-cyan-400"
                    : "text-gray-300"
                }`}
              >
                {link.name}
              </Link>
            ))}

            <button
              onClick={handleCategoryClick}
              className="text-sm font-medium text-gray-300 transition-colors hover:text-cyan-400 focus:outline-none"
            >
              Categories
            </button>
          </div>

          {/* DESKTOP RIGHT SECTION */}
          <div className="hidden md:flex items-center space-x-4">
            {userData ? (
              <div className="flex items-center gap-4">

                {/* DASHBOARD */}
                {showDashboardBtn ? (
                  <Link
                    to={dashboardPath}
                    className={`px-4 py-2 text-sm font-semibold rounded-lg border transition-all shadow-[0_0_10px_rgba(6,182,212,0.2)] ${
                      role === "admin"
                        ? "text-purple-400 border-purple-500/30 bg-purple-500/10 hover:bg-purple-500 hover:text-white"
                        : "text-cyan-400 border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500 hover:text-white"
                    }`}
                  >
                    {dashboardLabel}
                  </Link>
                ) : (
                  <Link
                    to="/mocktests"
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-yellow-400 border border-yellow-500/30 bg-yellow-500/10 rounded-lg hover:bg-yellow-500 hover:text-gray-900 transition-all"
                  >
                    <ShoppingBag size={16} />
                  </Link>
                )}

                {/* CART (Desktop) */}
                {role === "student" && (
                  <Link
                    to="/cart"
                    className="p-2 text-gray-300 hover:text-cyan-400 transition-colors relative"
                  >
                    <ShoppingCart size={22} />
                    {cartItems.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                        {cartItems.length}
                      </span>
                    )}
                  </Link>
                )}

                {/* PROFILE DROPDOWN */}
                <div className="relative">
                  <button
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="flex items-center gap-3 p-1 pr-3 rounded-full border border-gray-700 bg-gray-900 hover:border-gray-600 transition"
                  >
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-800 flex items-center justify-center border border-gray-600">
                      {profilePic ? (
                        <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-sm font-bold text-cyan-400">{userInitial}</span>
                      )}
                    </div>
                    <span className="text-sm font-medium text-gray-200">{firstName}</span>
                    <ChevronDown size={14} className="text-gray-500" />
                  </button>

                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-gray-900 border border-gray-800 rounded-xl shadow-xl py-2 animate-in fade-in">
                      {showDashboardBtn && (
                        <Link
                          to={dashboardPath}
                          className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white"
                        >
                          <LayoutDashboard size={16} className="mr-2" />
                          {dashboardLabel}
                        </Link>
                      )}

                     
                      <div className="border-t border-gray-800 my-1"></div>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-2 text-sm text-red-400 hover:bg-gray-800 hover:text-red-300"
                      >
                        <LogOut size={16} className="mr-2" /> Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-sm font-medium text-gray-300 hover:text-white transition">
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-5 py-2 text-sm font-bold bg-white text-gray-900 rounded-full hover:bg-cyan-50 transition transform hover:scale-105"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* ⭐⭐ MOBILE ICONS (CART + PROFILE + MENU) ⭐⭐ */}
          <div className="md:hidden flex items-center gap-4">

            {/* CART outside menu */}
            {userData && role === "student" && (
              <Link
                to="/cart"
                className="p-2 text-gray-300 hover:text-cyan-400 transition-colors relative"
              >
                <ShoppingCart size={22} />
                {cartItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                    {cartItems.length}
                  </span>
                )}
              </Link>
            )}

            {/* PROFILE outside menu */}
            {userData && (
              <button
                onClick={() => navigate("/profile")}
                className="w-8 h-8 rounded-full overflow-hidden border border-gray-700 bg-gray-900 flex items-center justify-center"
              >
                {profilePic ? (
                  <img src={profilePic} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-sm font-bold text-cyan-400">{userInitial}</span>
                )}
              </button>
            )}

            {/* MENU TOGGLE */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-300 hover:text-white p-2"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

        </div>
      </div>

      {/* ⭐ MOBILE MENU (ONLY NAV LINKS & ACCOUNT OPTIONS) ⭐ */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-gray-950/95 backdrop-blur-xl border-b border-gray-800 absolute top-full left-0 w-full animate-in slide-in-from-top-5 duration-300">
          <div className="px-4 py-6 space-y-4">

            <div className="space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="block px-3 py-2 rounded-lg text-base font-medium text-gray-300 hover:text-white hover:bg-gray-800"
                >
                  {link.name}
                </Link>
              ))}

              <button
                onClick={handleCategoryClick}
                className="block w-full text-left px-3 py-2 rounded-lg text-base font-medium text-gray-300 hover:text-white hover:bg-gray-800"
              >
                Categories
              </button>
            </div>

            <div className="border-t border-gray-800 my-2"></div>

            {userData ? (
              <div className="space-y-3">

                {showDashboardBtn ? (
                  <Link
                    to={dashboardPath}
                    className="flex items-center px-3 py-2 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white"
                  >
                    <LayoutDashboard size={18} className="mr-3 text-cyan-400" />
                    {dashboardLabel}
                  </Link>
                ) : (
                  <Link
                    to="/mocktests"
                    className="flex items-center px-3 py-2 rounded-lg text-yellow-400 hover:bg-gray-800"
                  >
                    <ShoppingBag size={18} className="mr-3" />
                    Browse Tests
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-3 py-2 rounded-lg text-red-400 hover:bg-red-900/20"
                >
                  <LogOut size={18} className="mr-3" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <Link
                  to="/login"
                  className="w-full text-center py-3 rounded-lg border border-gray-700 text-gray-300 font-medium hover:bg-gray-800 hover:text-white"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="w-full text-center py-3 rounded-lg bg-cyan-600 text-white font-bold hover:bg-cyan-500 shadow-lg shadow-cyan-900/20"
                >
                  Create Account
                </Link>
              </div>
            )}

          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
