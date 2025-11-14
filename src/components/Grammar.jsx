import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiCheck, FiCopy, FiAlertCircle } from "react-icons/fi";
import toast from "react-hot-toast";
import { checkGrammar, applyCorrections, calculateStats } from "../utils/api";

function Grammar({ isDark }) {
  const [inputValue, setInputValue] = useState("");
  const [outputValue, setOutputValue] = useState("");
  const [matches, setMatches] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    setError("");
  };

  const handleCheck = async () => {
    if (!inputValue.trim()) {
      toast.error("Please enter some text first");
      return;
    }

    setIsLoading(true);
    setError("");
    setOutputValue("");

    try {
      const data = await checkGrammar(inputValue);
      setMatches(data.matches || []);
      setStats(calculateStats(inputValue));

      if (!data.matches || data.matches.length === 0) {
        setOutputValue("✅ Perfect! No grammar issues found.");
        toast.success("No issues found!");
      } else {
        const corrected = applyCorrections(inputValue, data.matches);
        setOutputValue(corrected);
        toast.success(`Found ${data.matches.length} issue(s)`);
      }
    } catch (err) {
      setError("Failed to check grammar. Please try again.");
      toast.error("Grammar check failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(outputValue);
    toast.success("Copied to clipboard!");
  };

  const getCategoryColor = (category) => {
    const colors = {
      TYPOS: "from-red-500 to-pink-500",
      GRAMMAR: "from-orange-500 to-red-500",
      STYLE: "from-blue-500 to-cyan-500",
      MISC: "from-blue-400 to-blue-600",
    };
    return colors[category] || "from-blue-500 to-blue-600";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="text-center mb-12">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="inline-block mb-4 px-5 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-full"
        >
          <span className="text-sm font-semibold text-blue-700 dark:text-blue-300 flex items-center space-x-2">
            <FiCheck className="w-4 h-4" />
            <span>Advanced Grammar Analysis</span>
          </span>
        </motion.div>
        <h1 className="text-5xl md:text-6xl font-extrabold mb-4">
          <span className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 bg-clip-text text-transparent">
            Grammar Check
          </span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300">
          Detect and fix grammar, spelling, and style issues instantly
        </p>
      </div>

      {stats && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          <StatCard
            icon="📝"
            label="Words"
            value={stats.words}
            gradient="from-blue-500 to-cyan-500"
          />
          <StatCard
            icon="📊"
            label="Sentences"
            value={stats.sentences}
            gradient="from-blue-600 to-blue-500"
          />
          <StatCard
            icon="📏"
            label="Avg Words"
            value={stats.avgWordsPerSentence}
            gradient="from-cyan-500 to-blue-400"
          />
          <StatCard
            icon={matches.length > 0 ? "⚠️" : "✅"}
            label="Issues"
            value={matches.length}
            gradient={
              matches.length > 0
                ? "from-red-500 to-orange-500"
                : "from-green-500 to-emerald-500"
            }
          />
        </motion.div>
      )}

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          whileHover={{ scale: 1.02 }}
          className="backdrop-blur-lg bg-white/80 dark:bg-gray-800/80 rounded-3xl shadow-xl p-6 border border-gray-200/50 dark:border-gray-700/50"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center">
              <span className="mr-2">✍️</span>
              Your Text
            </h3>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {inputValue.length} characters
            </span>
          </div>
          <textarea
            value={inputValue}
            onChange={handleInputChange}
            placeholder="Type or paste your text here...\n\nExample: This are a test of the grammer checker."
            className="w-full h-80 p-4 bg-white/50 dark:bg-gray-900/50 border-2 border-gray-300 dark:border-gray-600 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800 dark:text-white placeholder-gray-400"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          whileHover={{ scale: 1.02 }}
          className="backdrop-blur-lg bg-white/80 dark:bg-gray-800/80 rounded-3xl shadow-xl p-6 border border-gray-200/50 dark:border-gray-700/50"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center">
              <span className="mr-2">✨</span>
              Corrected Text
            </h3>
            {outputValue &&
              outputValue !== "✅ Perfect! No grammar issues found." && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCopy}
                  className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm rounded-2xl hover:shadow-lg transition-all"
                >
                  <FiCopy className="w-4 h-4" />
                  <span>Copy</span>
                </motion.button>
              )}
          </div>
          <div className="w-full h-80 p-4 bg-white/50 dark:bg-gray-900/50 border-2 border-gray-300 dark:border-gray-600 rounded-2xl overflow-y-auto text-gray-800 dark:text-white">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      repeat: Infinity,
                      duration: 1,
                      ease: "linear",
                    }}
                    className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
                  ></motion.div>
                  <p className="text-gray-600 dark:text-gray-400">
                    Analyzing your text...
                  </p>
                </div>
              </div>
            ) : outputValue ? (
              <div className="whitespace-pre-wrap">{outputValue}</div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500 text-center">
                <div>
                  <div className="text-4xl mb-2">🎯</div>
                  <p>Corrected text will appear here</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <div className="flex justify-center mb-8">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleCheck}
          disabled={isLoading || !inputValue.trim()}
          className="flex items-center space-x-3 px-12 py-4 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 text-white text-lg font-bold rounded-2xl shadow-xl hover:shadow-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
              ></motion.div>
              <span>Checking...</span>
            </>
          ) : (
            <>
              <FiCheck className="w-5 h-5" />
              <span>Check Grammar</span>
            </>
          )}
        </motion.button>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-4 backdrop-blur-md bg-red-50/70 dark:bg-red-900/20 border-l-4 border-red-500 rounded-2xl"
        >
          <div className="flex items-center">
            <FiAlertCircle className="w-6 h-6 text-red-600 mr-3" />
            <p className="text-red-700 dark:text-red-400 font-medium">
              {error}
            </p>
          </div>
        </motion.div>
      )}

      {matches.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="backdrop-blur-lg bg-white/80 dark:bg-gray-800/80 rounded-3xl shadow-xl p-8 border border-gray-200/50 dark:border-gray-700/50"
        >
          <h3 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white flex items-center">
            <span className="mr-3">📋</span>
            Detailed Suggestions ({matches.length})
          </h3>
          <div className="space-y-4">
            {matches.slice(0, 10).map((match, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                className="relative overflow-hidden backdrop-blur-md bg-white/50 dark:bg-gray-900/30 rounded-2xl p-6 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-all"
              >
                <div
                  className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${getCategoryColor(
                    match.rule.category.id
                  )}`}
                ></div>
                <div className="ml-4">
                  <p className="font-semibold mb-3 text-gray-800 dark:text-white flex items-center flex-wrap">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm text-white bg-gradient-to-r ${getCategoryColor(
                        match.rule.category.id
                      )} mr-3 mb-2`}
                    >
                      {match.rule.category.name}
                    </span>
                    <span className="text-sm">{match.message}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-block px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-mono text-sm rounded-xl">
                      {inputValue.substring(
                        match.offset,
                        match.offset + match.length
                      )}
                    </span>
                    {match.replacements.length > 0 && (
                      <>
                        <span className="text-gray-400">→</span>
                        <span className="inline-block px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-mono text-sm rounded-xl">
                          {match.replacements[0].value}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

function StatCard({ icon, label, value, gradient }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      className="backdrop-blur-lg bg-white/80 dark:bg-gray-800/80 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border border-gray-200/50 dark:border-gray-700/50"
    >
      <div className="text-center">
        <div className="text-3xl mb-2">{icon}</div>
        <div
          className={`text-3xl font-bold bg-gradient-to-r ${gradient} bg-clip-text text-transparent mb-1`}
        >
          {value}
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">{label}</div>
      </div>
    </motion.div>
  );
}

export default Grammar;
