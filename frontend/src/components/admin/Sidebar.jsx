import React, { useState, useMemo, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchAdminProfile } from "../../redux/adminSlice";
import api from "../../api/axios"; // Adjust path if needed
import toast from "react-hot-toast"; 
import { setUserData } from "../../redux/userSlice";
import { clearCart } from "../../redux/cartSlice";

import {
  Home,
  Users,
  UserCog,
  BarChart3,
  FileText,
  ChevronDown,
  ChevronUp,
  Plus,
  CreditCard,
  LogOut,
  Menu,
  Settings,
  Wallet // Added for Gateway Settings icon
} from "lucide-react";

// ----------------------------------------------
// NAV ITEMS
// ----------------------------------------------
const navItems = [
  { name: "Dashboard", path: "/admin", icon: Home,end: true },

  {
    name: "Tests",
    key: "tests",
    icon: FileText,
    children: [
      { name: "Manage Tests", path: "/admin/tests/manage-tests", icon: BarChart3 },
      { name: "Add New Test", path: "/admin/tests/add-new-test", icon: Plus },
    ],
  },

  {
    name: "Users",
    key: "users",
    icon: Users,
    children: [
      {
        name: "Instructors",
        key: "instructors",
        icon: UserCog,
        children: [
          { name: "Manage Instructors", path: "/admin/users/instructors/manage", icon: UserCog },
          { name: "Add Instructor", path: "/admin/users/instructors/add", icon: Plus },
        ],
      },
      {
        name: "Students",
        key: "students",
        icon: Users,
        children: [
          { name: "Manage Students", path: "/admin/users/students/manage", icon: Users },
          { name: "Add Student", path: "/admin/users/students/add", icon: Plus },
        ],
      },
    ],
  },

  // ✅ UPDATED: Payments Dropdown
  {
    name: "Payments",
    key: "payments",
    icon: CreditCard,
    children: [
      { name: "Transactions", path: "/admin/payments", icon: FileText },       // Your existing History Page
      { name: "Gateway Settings", path: "/admin/payment-settings", icon: Wallet }, // The NEW Settings Page
    ],
  },
  
  { name: "Doubts", path: "/admin/doubts", icon: FileText },
  
  { name: "Profile Settings", path: "/admin/profile", icon: Settings }, 
];

// ----------------------------------------------
// MENU ITEM (Standard)
// ----------------------------------------------
const MenuItem = ({ item, depth = 0, isOpen, toggleOpen, openSections }) => {
  const location = useLocation();
  const isActive = useMemo(() => {
    if (item.path) return location.pathname === item.path;
    return item.children?.some(c => location.pathname.startsWith(c.path));
  }, [location.pathname]);

  const activeClass = `bg-blue-600 text-white shadow-md shadow-blue-600/30 border-l-4 border-blue-400`;
  const normalClass = `text-gray-400 hover:text-white hover:bg-gray-800`;
  const baseClass = `flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-all duration-200 ease-in-out cursor-pointer`;

  if (item.path) {
    return (
      <li>
        <NavLink to={item.path} end={item.end} className={({ isActive: exact }) => `${baseClass} ${exact ? activeClass : normalClass}`}>
          <div className="flex items-center gap-3">
            <item.icon className="w-5 h-5" />
            <span>{item.name}</span>
          </div>
        </NavLink>
      </li>
    );
  }

  return (
    <li>
      <div className={`${baseClass} ${isActive ? 'text-white bg-gray-800' : normalClass}`} onClick={() => toggleOpen(item.key)}>
        <div className="flex items-center gap-3">
          <item.icon className="w-5 h-5" />
          <span>{item.name}</span>
        </div>
        <span className="ml-auto">
          {isOpen ? <ChevronUp className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-gray-400'}`} /> : <ChevronDown className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-gray-400'}`} />}
        </span>
      </div>
      {isOpen && (
        <ul className="ml-2 mt-2 space-y-2 border-l border-gray-700/50 pl-4">
          {item.children.map(child => (
            <MenuItem key={child.name} item={child} depth={depth + 1} isOpen={child.children ? openSections[child.key] : false} toggleOpen={toggleOpen} openSections={openSections} />
          ))}
        </ul>
      )}
    </li>
  );
};

// ----------------------------------------------
// SIDEBAR (Main Component)
// ----------------------------------------------
const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { adminProfile } = useSelector((state) => state.admin || {}); 

  const [openSections, setOpenSections] = useState({});
  const [collapsed, setCollapsed] = useState(true);
  const [loading, setLoading] = useState(false)


  useEffect(() => {
    if (!adminProfile) {
      try {
        dispatch(fetchAdminProfile());
      } catch (err) {
        console.error("Failed to dispatch fetchAdminProfile:", err);
      }
    }
  }, [dispatch, adminProfile]);


  const handleLogout = async () => {
    setLoading(true);
    try {
      
      await api.get('/api/auth/logout'); 
      dispatch(setUserData(null)); 
      dispatch(clearCart());
      
     
      toast.success("Logged out successfully");
      
      // Navigate to login page (adjust path if it's /admin/login)
      navigate('/'); 
      
    } catch (error) {
      console.log(error);
      const message = error.response?.data?.message || "Logout failed";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const initializeOpenSections = () => {
    const newOpenSections = {};
    const path = location.pathname;
    navItems.forEach(level1 => {
        if (level1.children) {
            let isLevel1Open = false;
            level1.children.forEach(level2 => {
                if (level2.path && path.startsWith(level2.path)) isLevel1Open = true; 
                else if (level2.children) {
                    let isLevel2Open = false;
                    level2.children.forEach(level3 => {
                        if (level3.path && path.startsWith(level3.path)) { isLevel2Open = true; isLevel1Open = true; }
                    });
                    if (isLevel2Open) newOpenSections[level2.key] = true;
                }
            });
            if (isLevel1Open) newOpenSections[level1.key] = true;
        }
    });
    setOpenSections(newOpenSections);
  };

  useEffect(() => { initializeOpenSections(); }, [location.pathname]);
  const toggleOpen = key => setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));

  // Helper for Image
  const getAvatarUrl = () => {
    if (adminProfile?.avatar) {
      return `http://localhost:8000/${adminProfile.avatar.replace(/\\/g, "/")}`;
    }
    return `https://ui-avatars.com/api/?name=${adminProfile?.firstname || 'Admin'}+${adminProfile?.lastname || ''}&background=1C3C6B&color=fff`;
  };

  return (
    <>
      <div className="md:hidden fixed top-0 left-0 w-full p-4 bg-gray-900/95 backdrop-blur-md z-50 flex justify-between items-center">
        <h1 className="text-xl font-bold text-white">Admin Panel</h1>
        <Menu className="text-white w-6 h-6 cursor-pointer" onClick={() => setCollapsed(!collapsed)} />
      </div>

     <aside className={`
    bg-gray-900/95 backdrop-blur-lg shadow-2xl shadow-gray-900/50
    fixed top-0 left-0 h-screen 
    w-80  /* <--- CHANGED FROM w-64 to w-80 */
    transition-transform duration-300 ease-in-out
    ${collapsed ? "transform -translate-x-full md:translate-x-0" : "transform translate-x-0"}
    flex flex-col z-40
`}>
        
        <div className="flex flex-col items-center py-8 border-b border-gray-800 mt-14 md:mt-0 group relative">
           <div 
              className="relative cursor-pointer" 
              onClick={() => { navigate('/admin/profile'); setCollapsed(true); }}
           >
             <img
               src={getAvatarUrl()}
               className="w-16 h-16 rounded-full border-2 border-blue-600 shadow-xl hover:border-blue-400 transition"
               alt="Admin Avatar"
             />
             <div className="absolute bottom-0 right-0 bg-gray-800 p-1 rounded-full border border-gray-600">
               <Settings className="text-white w-3 h-3"/>
             </div>
           </div>

           <h4 className="text-white font-semibold mt-3 text-lg tracking-wide capitalize">
             {adminProfile?.firstname ? `${adminProfile.firstname} ${adminProfile.lastname}` : "Loading..."}
           </h4>
           <p className="text-blue-400 text-sm font-medium">System Admin</p>
        </div>

      <nav className="flex-grow overflow-y-auto px-4 py-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <ul className="space-y-1">
            {navItems.map(item => (
              <MenuItem key={item.name} item={item} depth={0} isOpen={openSections[item.key]} toggleOpen={toggleOpen} openSections={openSections} />
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-gray-800 mt-auto">
        <button 
            onClick={handleLogout}
            disabled={loading}
            className={`w-full bg-red-700/30 hover:bg-red-700/50 text-red-300 py-3 rounded-lg flex items-center gap-3 justify-center font-medium transition duration-200 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <LogOut className="w-4 h-4" /> 
          Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;