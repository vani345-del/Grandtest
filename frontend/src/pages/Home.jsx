// src/pages/Home.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { 
  HelpCircle, ChevronDown, ChevronUp, ArrowRight, 
  GraduationCap, Presentation, CheckCircle2 
} from "lucide-react"; 

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import HeroSection from "../components/sections/HeroSection";
import FeaturesSection from "../components/sections/FeaturesSection";
import CategoriesSection from "../components/sections/CategoriesSection";
import FeaturedTestsSection from "../components/sections/FeaturedTestsSection";
import TestimonialsSection from "../components/sections/TestimonialsSection";

import MockTestCard from "../components/MockTestCard";
import PremiumTestCard from "../components/PremiumTestCard";

import { fetchCategories } from "../redux/categorySlice";
import { fetchPublicMockTests } from "../redux/studentSlice";

/* =========================================
   1. NEW COMPONENT: ROLE SELECTION SECTION
   (Student vs Instructor Split)
   ========================================= */
const RoleSelectionSection = ({ onNavigate }) => {
  return (
    <section className="py-20 relative bg-gray-950 overflow-hidden">
       {/* Background Glows */}
      <div className="absolute top-1/2 left-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px]"></div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          
          {/* === STUDENT CARD === */}
          <div className="group relative p-1 rounded-2xl bg-gradient-to-b from-gray-800 to-gray-900 shadow-2xl hover:shadow-cyan-500/20 transition-all duration-500 hover:-translate-y-2">
             {/* Gradient Border Effect */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 opacity-20 group-hover:opacity-100 blur transition-opacity duration-500"></div>
            
            <div className="relative h-full bg-gray-900 rounded-xl p-8 lg:p-10 flex flex-col items-center text-center border border-gray-800">
              <div className="w-16 h-16 mb-6 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform duration-300">
                <GraduationCap size={32} />
              </div>
              
              <h3 className="text-2xl font-bold text-white mb-3">For Students</h3>
              <p className="text-gray-400 mb-8 leading-relaxed">
                Unlock unlimited mock tests, get detailed performance analytics, and compete with peers nationwide.
              </p>
              
              <ul className="text-left text-sm text-gray-500 space-y-3 mb-8 w-full max-w-xs mx-auto">
                <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-cyan-500"/> Real-time Rankings</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-cyan-500"/> Detailed Solutions</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-cyan-500"/> Performance Graphs</li>
              </ul>

              <button 
                onClick={onNavigate}
                className="mt-auto w-full py-3 rounded-lg font-bold bg-gray-800 text-white border border-gray-700 hover:bg-cyan-600 hover:border-cyan-500 hover:text-white transition-all duration-300 flex items-center justify-center gap-2"
              >
                Start Learning <ArrowRight size={18}/>
              </button>
            </div>
          </div>

          {/* === INSTRUCTOR CARD === */}
          <div className="group relative p-1 rounded-2xl bg-gradient-to-b from-gray-800 to-gray-900 shadow-2xl hover:shadow-indigo-500/20 transition-all duration-500 hover:-translate-y-2">
             {/* Gradient Border Effect */}
             <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-600 opacity-20 group-hover:opacity-100 blur transition-opacity duration-500"></div>

            <div className="relative h-full bg-gray-900 rounded-xl p-8 lg:p-10 flex flex-col items-center text-center border border-gray-800">
              <div className="w-16 h-16 mb-6 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform duration-300">
                <Presentation size={32} />
              </div>
              
              <h3 className="text-2xl font-bold text-white mb-3">For Instructors</h3>
              <p className="text-gray-400 mb-8 leading-relaxed">
                Create high-quality test series, reach thousands of students, and generate revenue from your expertise.
              </p>

              <ul className="text-left text-sm text-gray-500 space-y-3 mb-8 w-full max-w-xs mx-auto">
                <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-indigo-500"/> Easy Test Creation</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-indigo-500"/> Student Analytics</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-indigo-500"/> Monetize Content</li>
              </ul>

              <button 
                onClick={onNavigate}
                className="mt-auto w-full py-3 rounded-lg font-bold bg-gray-800 text-white border border-gray-700 hover:bg-indigo-600 hover:border-indigo-500 hover:text-white transition-all duration-300 flex items-center justify-center gap-2"
              >
                Become an Instructor <ArrowRight size={18}/>
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};


/* =========================================
   2. FAQ SECTION
   ========================================= */
const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(null);
  const faqs = [
    { q: "Can I attempt the tests on mobile?", a: "Yes! Our platform is fully responsive. You can take tests on your phone, tablet, or laptop anytime." },
    { q: "Are the Grand Tests real-time?", a: "Yes. Live Grand Tests run on a specific schedule to simulate the real exam environment and generate All-India Ranks." },
    { q: "Can I re-attempt a test?", a: "Standard Mock Tests can be re-attempted multiple times. Grand Tests are usually one-time to preserve ranking integrity, but become available for practice later." },
    { q: "Do I get detailed solutions?", a: "Absolutely. Immediately after submitting, you get a detailed analysis report with explanations for every correct and incorrect answer." },
  ];

  return (
    <section className="py-20 bg-gray-950 border-t border-gray-800">
      <div className="max-w-4xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-center mb-10 text-white">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden transition-colors hover:border-gray-700">
              <button 
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full flex justify-between items-center p-5 text-left focus:outline-none"
              >
                <span className="font-semibold text-gray-200">{faq.q}</span>
                {openIndex === idx ? <ChevronUp className="text-cyan-400"/> : <ChevronDown className="text-gray-500"/>}
              </button>
              {openIndex === idx && (
                <div className="p-5 pt-0 text-gray-400 border-t border-gray-800/50">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* =========================================
   3. CTA BANNER
   ========================================= */
const CTASection = ({ onSignup }) => (
  <section className="relative py-24 overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-700 opacity-90"></div>
    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
    
    <div className="relative max-w-5xl mx-auto px-6 text-center text-white">
      <h2 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">
        Ready to Top Your Next Exam?
      </h2>
      <p className="text-xl text-cyan-100 mb-10 max-w-2xl mx-auto">
        Join 150,000+ students practicing daily with our AI-powered test series. 
        Start your first test for free today.
      </p>
      <button 
        onClick={onSignup}
        className="px-10 py-4 bg-white text-blue-700 font-bold text-lg rounded-full hover:bg-gray-100 transition shadow-xl hover:scale-105 flex items-center gap-2 mx-auto"
      >
        Start Practicing Now <ArrowRight size={20} />
      </button>
    </div>
  </section>
);


/* =========================================
   MAIN HOME PAGE
   ========================================= */
const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const { items: categories, loading: categoryLoading } = useSelector(
    (state) => state.category
  );

  const { publicMocktests, publicStatus } = useSelector(
    (state) => state.students
  );

  // Split tests properly & LIMIT them
  const mockTests = publicMocktests
    .filter(t => !t.isGrandTest) 
    .slice(0, 4);

  const grandTests = publicMocktests
    .filter(t => t.isGrandTest === true)
    .slice(0, 4); 

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchPublicMockTests("?limit=20")); 
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/mocktests?q=${encodeURIComponent(search)}`);
  };

  const handleCategoryClick = (category) => {
    const slug = category.slug || category._id || category;
    navigate(`/mocktests?category=${encodeURIComponent(slug)}`);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col"> 
      <Navbar />

      <main className="flex-grow">
        
        {/* HERO */}
        <HeroSection search={search} setSearch={setSearch} onSubmit={handleSearch} />

        {/* FEATURES */}
        <FeaturesSection />

        {/* CATEGORIES */}
        <div id="categories-section">
        <CategoriesSection
          categories={categories}
          loading={categoryLoading}
          onCategoryClick={handleCategoryClick}
        />
        </div>

        {/* MOCK TESTS */}
        <FeaturedTestsSection
          id="mock-tests"
          title="Top Rated Mock Series"
          tests={mockTests}
          loading={publicStatus === "loading"}
          showViewAll
          CardComponent={MockTestCard}
          onViewAll={() => navigate("/mocktests")}
        />

        {/* GRAND TESTS */}
        <div className="bg-gray-900 border-t border-b border-gray-800">
          <FeaturedTestsSection
            id="grand-tests"
            title="All-India Grand Tests"
            tests={grandTests}
            loading={publicStatus === "loading"}
            showViewAll
            CardComponent={PremiumTestCard}
            onViewAll={() => navigate("/mocktests?filter=grand")}
          />
        </div>

        {/* TESTIMONIALS */}
        <TestimonialsSection />

        {/* ✅ NEW: JOIN SECTION (Student vs Instructor) */}
        <RoleSelectionSection onNavigate={() => navigate("/signup")} />
        
        {/* FAQ SECTION */}
        <FAQSection />

        {/* CTA BANNER */}
        <CTASection onSignup={() => navigate("/login")} />

      </main>

     
    </div>
  );
};

export default Home;