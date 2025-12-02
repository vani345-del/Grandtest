// frontend/src/pages/AllMockTests.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom"; 
import { IoSearch, IoFunnel, IoClose, IoFilter } from "react-icons/io5";

import {
  fetchPublicMockTests,
  setPublicCategoryFilter,
  setPublicSearch,
} from "../redux/studentSlice";

import { fetchCategories } from "../redux/categorySlice";
import FiltersPanel from "../components/FiltersPanel";
import MockTestCard from "../components/MockTestCard";

export default function AllMockTests({ isEmbedded = false }) {
  const dispatch = useDispatch();
  
  // Get access to URL parameters
  const [searchParams] = useSearchParams();

  // Redux states
  const { publicMocktests, publicStatus, publicError, filters } = useSelector(
    (state) => state.students
  );

  const { items: categories, loading: categoriesLoading } = useSelector(
    (state) => state.category
  );

  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  
  // Local state for Test Type Filter (All / Mock / Upcoming Grand)
  const [testTypeFilter, setTestTypeFilter] = useState("all");

  /* ============================================================
      1. URL SYNCHRONIZATION
  ============================================================ */
  useEffect(() => {
    const categoryFromUrl = searchParams.get("category");
    const searchFromUrl = searchParams.get("q");

    if (categoryFromUrl) {
      dispatch(setPublicCategoryFilter(categoryFromUrl));
    }
    if (searchFromUrl) {
      dispatch(setPublicSearch(searchFromUrl));
    }
  }, [dispatch, searchParams]);


  /* ============================================================
      2. FETCH LOGIC
  ============================================================ */
  const buildQuery = (filters) => {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.category) params.set("category", filters.category);
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  };

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    const qs = buildQuery(filters);
    dispatch(fetchPublicMockTests(qs));
  }, [dispatch, filters]);

  const handleSearchChange = (e) => {
    dispatch(setPublicSearch(e.target.value));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const qs = buildQuery(filters);
    dispatch(fetchPublicMockTests(qs));
  };

  const handleSelectCategory = (catId) => {
    dispatch(setPublicCategoryFilter(catId));
    setIsFilterPanelOpen(false);
  };

  /* ============================================================
      3. CLIENT-SIDE SORTING, FILTERING & LOGIC
  ============================================================ */
  const sortedAndFilteredTests = useMemo(() => {
    if (!publicMocktests) return [];

    // ⭐ STEP 1: Sort by creation date (Newest first - descending)
    const sorted = [...publicMocktests].sort((a, b) => {
        // Assuming the backend returns 'createdAt' field
        const dateA = new Date(a.createdAt);
        const dateB = new Date(b.createdAt);
        // Use descending order: b - a
        return dateB.getTime() - dateA.getTime();
    });
    
    const now = new Date();

    // ⭐ STEP 2: Apply Type Filter
    return sorted.filter((test) => {
      // Logic to determine if it's a Grand Test
      const isGrand = test.isGrandTest === true || test.title?.toLowerCase().includes("grand");
      
      // Logic for Date (Use scheduledFor, fallback to availableFrom)
      const eventDate = new Date(test.scheduledFor || test.availableFrom);
      const isUpcoming = eventDate > now;

      switch (testTypeFilter) {
        case "mock":
          // Show only Standard Mock Tests (Not Grand)
          return !isGrand;
        
        case "grand_upcoming":
          // Show ONLY Grand Tests that are in the FUTURE
          return isGrand && isUpcoming;

        case "all":
        default:
          return true; 
      }
    });
  }, [publicMocktests, testTypeFilter]);


  /* ============================================================
      UI HELPER COMPONENTS
  ============================================================ */
  const TestTypeFilter = () => (
    <div className={`mb-6 p-4 rounded-xl border shadow-sm ${isEmbedded ? 'bg-gray-50 border-gray-200' : 'bg-gray-900 border-gray-700'}`}>
        <div className="flex items-center gap-2 mb-3">
            <IoFilter className="text-cyan-500"/>
            <h3 className={`font-semibold ${isEmbedded ? 'text-gray-700' : 'text-gray-200'}`}>
                Test Type
            </h3>
        </div>
        <select
            value={testTypeFilter}
            onChange={(e) => setTestTypeFilter(e.target.value)}
            className={`w-full p-2.5 rounded-lg outline-none border transition-colors ${
                isEmbedded 
                ? 'bg-white border-gray-300 text-gray-800 focus:border-cyan-500' 
                : 'bg-gray-800 border-gray-600 text-white focus:border-cyan-500'
            }`}
        >
            <option value="all">Show All</option>
            <option value="mock">Standard Mock Tests</option>
            <option value="grand_upcoming">🚀 Upcoming Grand Tests</option>
        </select>
    </div>
  );

  /* ============================================================
      STYLES
  ============================================================ */
  const containerClass = isEmbedded 
    ? "text-gray-900" 
    : "bg-gray-950 min-h-screen pt-28 pb-16 text-white";
    
  const contentWrapperClass = isEmbedded 
    ? "mx-auto" 
    : "max-w-7xl mx-auto px-4";
  
  const headerClass = isEmbedded
    ? "mb-6 text-left" 
    : "mb-10 text-center";
    
  const titleClass = isEmbedded
    ? "text-2xl font-semibold text-gray-800"
    : "text-4xl font-extrabold";

  return (
    <div className={containerClass}>
      <div className={contentWrapperClass}>

        {/* HEADER */}
        <header className={headerClass}>
          <h1 className={titleClass}>
            {isEmbedded ? "Explore More Tests" : "Explore All Mock Tests"}
          </h1>
          <p className={isEmbedded ? "text-gray-600 mt-1" : "text-gray-400 mt-3 text-lg"}>
            Search & filter test series
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          {/* SIDEBAR (Desktop) */}
          <aside className="hidden md:block md:col-span-1">
            <TestTypeFilter />

            <FiltersPanel
              categories={categories}
              loading={categoriesLoading}
              selectedCategory={filters.category}
              onSelectCategory={handleSelectCategory}
            />
          </aside>

          {/* MAIN CONTENT */}
          <main className="md:col-span-3">

            {/* SEARCH BAR */}
            <div className="flex gap-4 mb-8">
              <form
                onSubmit={handleSearchSubmit}
                className={`flex flex-grow shadow-lg rounded-xl overflow-hidden border ${isEmbedded ? 'border-gray-300 bg-white' : 'border-gray-700 bg-gray-900'}`}
              >
                <input
                  value={filters.q}
                  onChange={handleSearchChange}
                  placeholder="Search tests..."
                  className={`flex-grow p-4 outline-none ${isEmbedded ? 'bg-white text-gray-800' : 'bg-gray-900 text-white'}`}
                />
                <button
                  type="submit"
                  className="px-6 py-4 bg-cyan-600 text-white hover:bg-cyan-500"
                >
                  <IoSearch className="h-6 w-6" />
                </button>
              </form>

              {/* MOBILE FILTER BTN */}
              <button
                onClick={() => setIsFilterPanelOpen(true)}
                className="md:hidden p-3 bg-gray-900 text-cyan-400 border border-cyan-400 rounded-xl shadow-lg"
              >
                <IoFunnel className="h-6 w-6" />
              </button>
            </div>
            
            {/* MOBILE FILTER DRAWER */}
            {isFilterPanelOpen && (
              <div className="fixed inset-0 z-50 bg-black bg-opacity-60 flex justify-end md:hidden">
                <div className={`w-full max-w-xs p-6 h-full overflow-y-auto ${isEmbedded ? 'bg-white text-gray-900' : 'bg-gray-950 text-white'}`}>
                  <div className="flex justify-between mb-6">
                    <h2 className="text-2xl font-bold">Filters</h2>
                    <button onClick={() => setIsFilterPanelOpen(false)}>
                      <IoClose className="h-8 w-8 text-gray-500" />
                    </button>
                  </div>

                  <TestTypeFilter />

                  <FiltersPanel
                    categories={categories}
                    loading={categoriesLoading}
                    selectedCategory={filters.category}
                    onSelectCategory={handleSelectCategory}
                  />
                </div>
              </div>
            )}

            {/* LOADING */}
            {publicStatus === "loading" && (
              <div className="flex justify-center items-center h-48">
                <svg className="animate-spin h-8 w-8 text-cyan-400" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.3 0 0 5.3 0 12h4z"></path>
                </svg>
                <p className="ml-3 text-lg text-gray-400">Loading tests...</p>
              </div>
            )}

            {/* ✅ FIXED RESULT LIST: Using sortedAndFilteredTests */}
            {publicStatus === "succeeded" && sortedAndFilteredTests.length > 0 && (
               <div className="grid gap-6 grid-cols-1 sm:grid-cols-2">
                {sortedAndFilteredTests.map((test) => (
                  <MockTestCard
                    key={test._id}
                    test={test}
                    isEmbedded={isEmbedded} 
                  />
                ))}
              </div>
            )}

            {/* EMPTY STATE */}
            {publicStatus === "succeeded" && sortedAndFilteredTests.length === 0 && (
              <div className="flex flex-col items-center justify-center mt-10 p-8 rounded-xl border border-dashed border-gray-700">
                <p className="text-gray-400 text-xl">No tests found.</p>
                {testTypeFilter === 'grand_upcoming' && (
                    <p className="text-gray-500 mt-2 text-sm">There are no upcoming Grand Tests scheduled at this moment.</p>
                )}
              </div>
            )}

            {/* ERROR */}
            {publicStatus === "failed" && (
              <div className="text-red-400 pt-4 text-center text-lg">
                {publicError}
              </div>
            )}
          </main>
        </div>
        
      </div>
    </div>
  );
}