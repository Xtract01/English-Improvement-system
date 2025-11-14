import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";
import { motion } from "framer-motion";
import { Toaster } from "react-hot-toast";
import {
  FiCheck,
  FiMic,
  FiFileText,
  FiSun,
  FiMoon,
  FiMessageCircle,
  FiZap,
  FiTarget,
  FiGlobe,
} from "react-icons/fi";
import Grammar from "./components/Grammar";
import VoiceChat from "./components/TalkMate";
import Summarizer from "./components/Summarizer";

function App() {
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <Router>
      <div className={isDark ? "dark" : ""}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-gray-900 dark:via-slate-900 dark:to-gray-900 transition-all duration-500">
          <Toaster position="top-right" />

          {/* Subtle Background Pattern */}
          <div className="fixed inset-0 opacity-20 dark:opacity-10 pointer-events-none">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `radial-gradient(circle at 2px 2px, rgba(59, 130, 246, 0.12) 1px, transparent 0)`,
                backgroundSize: "48px 48px",
              }}
            ></div>
          </div>

          {/* Header */}
          <motion.header
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="relative backdrop-blur-md bg-white/90 dark:bg-gray-900/90 shadow-sm border-b border-blue-100 dark:border-gray-800 sticky top-0 z-50"
          >
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4">
              <div className="flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="group flex items-center space-x-3">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-12 h-12 bg-gradient-to-tr from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center shadow-lg"
                  >
                    <FiMessageCircle className="w-7 h-7 text-white" />
                  </motion.div>
                  <div>
                    <span className="text-2xl font-bold text-gray-800 dark:text-white tracking-tight">
                      English<span className="text-blue-500">Flow</span>
                    </span>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                      Learn Naturally
                    </p>
                  </div>
                </Link>

                <NavLinks />

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleTheme}
                  className="p-3 rounded-2xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  {isDark ? (
                    <FiSun className="w-5 h-5 text-yellow-500" />
                  ) : (
                    <FiMoon className="w-5 h-5 text-gray-600" />
                  )}
                </motion.button>
              </div>

              <div className="md:hidden mt-4">
                <NavLinks mobile />
              </div>
            </div>
          </motion.header>

          <main className="relative">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/grammar" element={<Grammar isDark={isDark} />} />
              <Route path="/voice" element={<VoiceChat isDark={isDark} />} />
              <Route
                path="/summarizer"
                element={<Summarizer isDark={isDark} />}
              />
            </Routes>
          </main>

          {/* Footer */}
          <motion.footer
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="relative mt-20 py-12 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-t border-gray-200 dark:border-gray-800"
          >
            <div className="max-w-7xl mx-auto px-6 text-center">
              <div className="mb-6">
                <p className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                  EnglishFlow
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Master English naturally with intelligent learning tools
                </p>
              </div>
              <div className="flex justify-center flex-wrap gap-3 mb-6">
                <motion.span
                  whileHover={{ scale: 1.05 }}
                  className="px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium"
                >
                  Advanced Grammar
                </motion.span>
                <motion.span
                  whileHover={{ scale: 1.05 }}
                  className="px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium"
                >
                  Voice Practice
                </motion.span>
                <motion.span
                  whileHover={{ scale: 1.05 }}
                  className="px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium"
                >
                  Smart Summarization
                </motion.span>
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-600">
                © 2025 EnglishFlow. Empowering learners worldwide.
              </div>
            </div>
          </motion.footer>
        </div>
      </div>
    </Router>
  );
}

// Navigation with consistent blue theme
function NavLinks({ mobile = false }) {
  const location = useLocation();

  const links = [
    {
      to: "/grammar",
      label: "Grammar Check",
      icon: FiCheck,
      activeClass: "bg-blue-500 text-white shadow-lg shadow-blue-500/30",
      inactiveClass:
        "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300",
    },
    {
      to: "/voice",
      label: "Voice Practice",
      icon: FiMic,
      activeClass: "bg-blue-500 text-white shadow-lg shadow-blue-500/30",
      inactiveClass:
        "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300",
    },
    {
      to: "/summarizer",
      label: "Summarize",
      icon: FiFileText,
      activeClass: "bg-blue-500 text-white shadow-lg shadow-blue-500/30",
      inactiveClass:
        "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300",
    },
  ];

  return (
    <nav
      className={
        mobile ? "flex flex-col space-y-2" : "hidden md:flex space-x-2"
      }
    >
      {links.map((link) => {
        const isActive = location.pathname === link.to;
        const Icon = link.icon;

        return (
          <Link key={link.to} to={link.to}>
            <motion.div
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center space-x-2 px-5 py-2.5 rounded-2xl font-medium transition-all ${
                isActive ? link.activeClass : link.inactiveClass
              } hover:shadow-md`}
            >
              <Icon className="w-4 h-4" />
              <span className="font-semibold">{link.label}</span>
            </motion.div>
          </Link>
        );
      })}
    </nav>
  );
}

// Home Page
function Home() {
  return (
    <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-24"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-full mb-6"
        >
          <FiZap className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">
            Your Path to English Mastery
          </span>
        </motion.div>

        <h1 className="text-6xl md:text-7xl font-bold mb-6">
          <span className="text-gray-900 dark:text-white">English</span>
          <span className="text-blue-500">Flow</span>
        </h1>

        <p className="text-2xl text-gray-600 dark:text-gray-300 mb-4 font-medium">
          Learn English Naturally, Speak with Confidence
        </p>
        <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10">
          Practice speaking, perfect your grammar, and summarize content — all
          in one platform
        </p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex flex-wrap justify-center gap-4"
        >
          <Link to="/voice">
            <motion.button
              whileHover={{
                scale: 1.05,
                boxShadow: "0 20px 25px -5px rgba(59, 130, 246, 0.3)",
              }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-2xl font-semibold shadow-lg"
            >
              <FiMic className="w-5 h-5" />
              <span>Start Speaking</span>
            </motion.button>
          </Link>
          <Link to="/grammar">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center space-x-2 px-8 py-4 bg-white dark:bg-gray-800 text-gray-800 dark:text-white rounded-2xl font-semibold shadow-md border-2 border-gray-200 dark:border-gray-700"
            >
              <FiCheck className="w-5 h-5" />
              <span>Check Grammar</span>
            </motion.button>
          </Link>
        </motion.div>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-8 mb-24">
        <FeatureCard
          to="/grammar"
          icon={FiCheck}
          title="Grammar Check"
          description="Instantly detect and correct grammar, spelling, and punctuation errors"
          delay={0.1}
        />
        <FeatureCard
          to="/voice"
          icon={FiMic}
          title="Voice Practice"
          description="Practice speaking English with real-time AI conversation and feedback"
          delay={0.2}
        />
        <FeatureCard
          to="/summarizer"
          icon={FiFileText}
          title="Smart Summarize"
          description="Condense long texts into clear, concise summaries in seconds"
          delay={0.3}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-md rounded-3xl p-12 shadow-xl border border-gray-200 dark:border-gray-700"
      >
        <h2 className="text-4xl font-bold text-center mb-12 text-gray-900 dark:text-white">
          Why Choose EnglishFlow?
        </h2>
        <div className="grid md:grid-cols-3 gap-10">
          <BenefitCard
            icon={FiZap}
            title="Instant Results"
            text="Get real-time feedback"
          />
          <BenefitCard
            icon={FiTarget}
            title="Personalized"
            text="Adapts to your style"
          />
          <BenefitCard
            icon={FiGlobe}
            title="Accessible"
            text="Learn anywhere"
          />
        </div>
      </motion.div>
    </div>
  );
}

function FeatureCard({ to, icon: Icon, title, description, delay }) {
  return (
    <Link to={to}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        whileHover={{
          y: -8,
          boxShadow: "0 25px 50px -12px rgba(59, 130, 246, 0.2)",
        }}
        className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-3xl p-8 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-400 hover:shadow-blue-200/50 transition-all cursor-pointer"
      >
        <motion.div
          whileHover={{ scale: 1.1, rotate: 5 }}
          className="text-5xl mb-5"
        >
          <Icon className="w-12 h-12 text-blue-500" />
        </motion.div>
        <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
          {title}
        </h3>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
          {description}
        </p>
      </motion.div>
    </Link>
  );
}

function BenefitCard({ icon: Icon, title, text }) {
  return (
    <motion.div whileHover={{ scale: 1.05 }} className="text-center">
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        className="inline-block text-5xl mb-4"
      >
        <Icon className="w-12 h-12 mx-auto text-blue-500" />
      </motion.div>
      <h4 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">
        {title}
      </h4>
      <p className="text-gray-600 dark:text-gray-400">{text}</p>
    </motion.div>
  );
}

export default App;
