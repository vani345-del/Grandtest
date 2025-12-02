import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories } from "../../redux/categorySlice";
import { useNavigate, Link } from "react-router-dom";
import AddCategory from "./AddCategory";
import { FaArrowLeft } from "react-icons/fa";

// --------------------------------------------------
// CLEAN IMAGE URL BUILDER
// --------------------------------------------------
const getImageUrl = (imagePath) => {
    if (!imagePath) return null;

    let cleaned = imagePath.trim();

    if (!cleaned.startsWith("/")) {
        cleaned = "/" + cleaned;
    }

    return `http://localhost:8000${cleaned}`;
};

const SelectCategoryForCreation = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { items: categories, loading } = useSelector((state) => state.category);
    const [showAddForm, setShowAddForm] = useState(false);

    useEffect(() => {
        dispatch(fetchCategories());

        const refresh = () => dispatch(fetchCategories());
        window.addEventListener("categoryAdded", refresh);

        return () => window.removeEventListener("categoryAdded", refresh);
    }, [dispatch]);

    if (loading)
        return (
            <div className="flex justify-center items-center min-h-[50vh]">
                <p className="text-gray-500 font-medium animate-pulse">Loading Categories...</p>
            </div>
        );

    return (
        <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto min-h-screen">
            {/* BACK LINK */}
            <Link
                to="/admin"
                className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 mb-6 transition font-medium"
            >
                <FaArrowLeft />
                Back to Dashboard
            </Link>

            {/* HEADER SECTION (Responsive: Stack on mobile, Row on Desktop) */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                    <span role="img" aria-label="books">📚</span> Manage Test Categories
                </h1>

                <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="w-full md:w-auto bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2 font-medium"
                >
                    {showAddForm ? "Close Form" : "+ Add Category"}
                </button>
            </div>

            {/* ADD FORM CONTAINER */}
            {showAddForm && (
                <div className="mb-8 border border-gray-200 rounded-xl shadow-lg p-1 bg-white overflow-hidden transition-all duration-300">
                    <AddCategory />
                </div>
            )}

            {/* INFO BANNER */}
            <div className="mb-8 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
                <p className="text-sm md:text-base text-gray-700">
                    Click a category card below to view or create tests within that category.
                </p>
            </div>

            {/* CATEGORY GRID (Responsive Columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
                {categories.map((cat) => {
                    const finalImgUrl = getImageUrl(cat.image);

                    return (
                        <div
                            key={cat._id}
                            onClick={() => navigate(`/admin/mocktests/${cat.slug}`)}
                            className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100 cursor-pointer transition-all duration-300 transform hover:-translate-y-1 overflow-hidden"
                        >
                            {/* IMAGE CONTAINER */}
                            <div className="h-48 sm:h-40 w-full bg-gray-100 relative overflow-hidden">
                                {finalImgUrl ? (
                                    <img
                                        src={finalImgUrl}
                                        alt={cat.name}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-50">
                                        <span className="text-sm font-medium">No Image</span>
                                    </div>
                                )}
                                
                                {/* Overlay Gradient on Hover */}
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                            </div>

                            {/* CARD FOOTER */}
                            <div className="p-4 text-center border-t border-gray-50">
                                <h3 className="font-bold text-gray-800 text-lg md:text-base group-hover:text-blue-600 transition-colors truncate">
                                    {cat.name}
                                </h3>
                                <p className="text-xs text-gray-400 mt-1 font-medium uppercase tracking-wide">
                                    View Tests
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* EMPTY STATE */}
            {!loading && categories.length === 0 && (
                <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                    <p className="text-gray-500 text-lg">No categories found.</p>
                    <button 
                        onClick={() => setShowAddForm(true)}
                        className="mt-4 text-blue-600 font-medium hover:underline"
                    >
                        Create your first category
                    </button>
                </div>
            )}
        </div>
    );
};

export default SelectCategoryForCreation;