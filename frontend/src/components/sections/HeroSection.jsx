// src/components/sections/HeroSection.jsx
import React from "react";
import SearchBar from "../SearchBar"; // Ensure this component accepts className props for sizing if needed
import hero from "../../assets/hero.png";
import { Rocket, Target, Trophy, Sparkles, CheckCircle2 } from "lucide-react";

const HeroSection = ({ search, setSearch, onSubmit }) => {
  return (
    <section className="relative bg-gray-950 pt-20 pb-20 lg:pt-20 lg:pb-32 overflow-hidden">
      
      {/* ================= BACKGROUND FX ================= */}
      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      
      {/* Glowing Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-[128px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">

          {/* ================= LEFT CONTENT ================= */}
          <div className="text-left space-y-8">
            
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-900/50 border border-cyan-500/30 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              <span className="text-xs font-semibold text-cyan-300 tracking-wide uppercase">
                New Grand Tests Added
              </span>
            </div>

            {/* Heading */}
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
              Unlock Your Potential with <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 animate-gradient-x">
                Premium Test Series
              </span>
            </h1>

            {/* Subtext - Specific to LMS/Buying */}
            <p className="text-lg text-gray-400 max-w-xl leading-relaxed">
              The ultimate marketplace for exam success. Purchase 
              <span className="text-gray-200 font-medium"> Subject-Wise Modules</span>, 
              <span className="text-gray-200 font-medium"> Full-Length Grand Tests</span>, 
              and get ranked against the nation's best aspirants.
            </p>

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-4 text-sm text-gray-300 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span>Verified Content</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-500" />
                <span>Instant Access</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-purple-500" />
                <span>AI Analytics</span>
              </div>
            </div>

            {/* Search Bar Container */}
            <div className="relative max-w-lg mt-8 group">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative">
                <SearchBar value={search} onChange={setSearch} onSubmit={onSubmit} />
              </div>
              <p className="mt-3 text-xs text-gray-500">
                Popular: <span className="text-cyan-400 cursor-pointer hover:underline">NEET PG</span>, <span className="text-cyan-400 cursor-pointer hover:underline">Grand Test 5</span>, <span className="text-cyan-400 cursor-pointer hover:underline">Anatomy</span>
              </p>
            </div>
          </div>

          {/* ================= RIGHT VISUALS ================= */}
          <div className="relative lg:h-[600px] flex items-center justify-center lg:justify-end">
            
            {/* Abstract Background behind image */}
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 to-purple-500/10 rounded-full blur-3xl transform rotate-12" />

            {/* Main Image */}
            <img
              src={hero}
              alt="Student using LMS"
              className="relative z-10 w-full max-w-md lg:max-w-xl object-contain drop-shadow-[0_20px_50px_rgba(8,112,184,0.3)] transform transition hover:scale-105 duration-700"
            />

            {/* Floating Stats Cards (Glassmorphism) */}
            <div className="absolute top-10 right-0 lg:right-10 z-20 bg-gray-900/60 backdrop-blur-xl border border-gray-700 p-4 rounded-2xl shadow-xl animate-bounce-slow hidden sm:block">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-500/20 rounded-lg text-yellow-400">
                  <Trophy size={24} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase font-bold">Top Rank</p>
                  <p className="text-white font-bold">#1 Achieved</p>
                </div>
              </div>
            </div>

            <div className="absolute bottom-20 left-0 z-20 bg-gray-900/60 backdrop-blur-xl border border-gray-700 p-4 rounded-2xl shadow-xl animate-bounce-slow delay-700 hidden sm:block">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400">
                  <Target size={24} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase font-bold">Accuracy</p>
                  <p className="text-white font-bold">98.5%</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;