import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiFileText, FiCopy, FiZap, FiBook } from "react-icons/fi";
import toast from "react-hot-toast";
import { summarizeText, calculateStats } from "../utils/api";

function Summarizer({ isDark }) {
  const [inputValue, setInputValue] = useState("");
  const [outputValue, setOutputValue] = useState("");
  const [maxLength, setMaxLength] = useState(150);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [stats, setStats] = useState(null);

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    setStats(calculateStats(e.target.value));
    setError("");
  };

  const handleSummarize = async () => {
    if (!inputValue.trim()) {
      toast.error("Please enter some text first");
      return;
    }

    const wordCount = inputValue.trim().split(/\s+/).length;
    if (wordCount < 50) {
      toast.error("Text is too short. Please enter at least 50 words.");
      return;
    }

    setIsLoading(true);
    setError("");
    setOutputValue("");

    try {
      const result = await summarizeText(inputValue, maxLength);
      setOutputValue(result);
      toast.success("Summary generated!");
    } catch (err) {
      if (err.message.includes("loading")) {
        setError(
          "⏳ AI model is loading. Please wait 20-30 seconds and try again."
        );
        toast.error("Model loading, please retry");
      } else {
        setError(`Error: ${err.message}`);
        toast.error("Summarization failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(outputValue);
    toast.success("Copied to clipboard!");
  };

  const lengthPresets = [
    { value: 50, label: "Brief", icon: FiZap },
    { value: 150, label: "Standard", icon: FiFileText },
    { value: 300, label: "Detailed", icon: FiBook },
  ];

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
            <FiFileText className="w-4 h-4" />
            <span>AI-Powered Summarization</span>
          </span>
        </motion.div>
        <h1 className="text-5xl md:text-6xl font-extrabold mb-4">
          <span className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 bg-clip-text text-transparent">
            Smart Summarizer
          </span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300">
          Condense long texts into concise, readable summaries
        </p>
      </div>

      {stats && stats.words > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-3 md:grid-cols-6 gap-4 mb-8"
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
            icon="🔤"
            label="Characters"
            value={stats.characters}
            gradient="from-cyan-500 to-blue-400"
          />
          <StatCard
            icon="📏"
            label="Avg Words"
            value={stats.avgWordsPerSentence}
            gradient="from-blue-400 to-cyan-400"
          />
          <StatCard
            icon="⏱️"
            label="Read Time"
            value={`${Math.ceil(stats.words / 200)}m`}
            gradient="from-blue-500 to-blue-600"
          />
          <StatCard
            icon="🎯"
            label="Target"
            value={`${maxLength}w`}
            gradient="from-cyan-500 to-blue-500"
          />
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="backdrop-blur-lg bg-white/80 dark:bg-gray-800/80 rounded-3xl shadow-xl p-6 mb-8 border border-gray-200/50 dark:border-gray-700/50"
      >
        <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-white flex items-center">
          <FiFileText className="w-5 h-5 mr-2" />
          Summary Length
        </h3>
        <div className="grid grid-cols-3 gap-4 mb-6">
          {lengthPresets.map((preset) => {
            const Icon = preset.icon;
            return (
              <motion.button
                key={preset.value}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setMaxLength(preset.value)}
                className={`p-4 rounded-2xl border-2 transition-all ${
                  maxLength === preset.value
                    ? "bg-gradient-to-br from-blue-500 to-cyan-500 text-white border-transparent shadow-xl"
                    : "backdrop-blur-md bg-white/50 dark:bg-gray-900/50 border-gray-300 dark:border-gray-600 hover:border-blue-500"
                }`}
              >
                <Icon
                  className={`w-8 h-8 mx-auto mb-2 ${
                    maxLength === preset.value ? "text-white" : "text-blue-500"
                  }`}
                />
                <div
                  className={`font-bold ${
                    maxLength === preset.value
                      ? "text-white"
                      : "text-gray-800 dark:text-white"
                  }`}
                >
                  {preset.label}
                </div>
                <div
                  className={`text-sm ${
                    maxLength === preset.value
                      ? "text-white/90"
                      : "text-gray-600 dark:text-gray-400"
                  }`}
                >
                  ~{preset.value} words
                </div>
              </motion.button>
            );
          })}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Custom Length:{" "}
            <span className="font-bold text-blue-600 dark:text-blue-400">
              {maxLength} words
            </span>
          </label>
          <input
            type="range"
            min="50"
            max="300"
            step="25"
            value={maxLength}
            onChange={(e) => setMaxLength(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-2">
            <span>50</span>
            <span>175</span>
            <span>300</span>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          whileHover={{ scale: 1.02 }}
          className="backdrop-blur-lg bg-white/80 dark:bg-gray-800/80 rounded-3xl shadow-xl p-6 border border-gray-200/50 dark:border-gray-700/50"
        >
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-white flex items-center">
            <span className="mr-2">📄</span>
            Long Text
            {stats && stats.words > 0 && (
              <span className="ml-auto text-sm text-gray-500">
                {stats.words} words
              </span>
            )}
          </h3>
          <textarea
            value={inputValue}
            onChange={handleInputChange}
            placeholder="Paste a long article or document here (at least 50 words)...\n\nThe AI will analyze and condense it into a concise summary."
            className="w-full h-96 p-4 bg-white/50 dark:bg-gray-900/50 border-2 border-gray-300 dark:border-gray-600 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800 dark:text-white placeholder-gray-400"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          whileHover={{ scale: 1.02 }}
          className="backdrop-blur-lg bg-white/80 dark:bg-gray-800/80 rounded-3xl shadow-xl p-6 border border-gray-200/50 dark:border-gray-700/50"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center">
              <span className="mr-2">✨</span>
              Summary
            </h3>
            {outputValue && !outputValue.includes("warming up") && (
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
          <div className="w-full h-96 p-4 bg-white/50 dark:bg-gray-900/50 border-2 border-gray-300 dark:border-gray-600 rounded-2xl overflow-y-auto text-gray-800 dark:text-white">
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
                    Generating summary...
                  </p>
                </div>
              </div>
            ) : outputValue ? (
              <div className="whitespace-pre-wrap leading-relaxed">
                {outputValue}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500 text-center">
                <div>
                  <div className="text-4xl mb-2">📋</div>
                  <p>Summary will appear here</p>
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
          onClick={handleSummarize}
          disabled={
            isLoading || !inputValue.trim() || (stats && stats.words < 50)
          }
          className="flex items-center space-x-3 px-12 py-4 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 text-white text-lg font-bold rounded-2xl shadow-xl hover:shadow-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
              ></motion.div>
              <span>Summarizing...</span>
            </>
          ) : (
            <>
              <FiZap className="w-5 h-5" />
              <span>Generate Summary</span>
            </>
          )}
        </motion.button>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-4 backdrop-blur-md bg-yellow-50/70 dark:bg-yellow-900/20 border-l-4 border-yellow-500 rounded-2xl"
        >
          <p className="text-yellow-700 dark:text-yellow-400 font-medium">
            {error}
          </p>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="backdrop-blur-lg bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-3xl p-8 shadow-xl border border-blue-200/50 dark:border-blue-700/50"
      >
        <h4 className="font-bold text-2xl mb-6 text-gray-800 dark:text-white flex items-center">
          <span className="mr-3 text-3xl">💡</span>
          Best Practices
        </h4>
        <div className="grid md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
          {[
            "Minimum 50 words for meaningful summaries",
            "Works best with articles and structured content",
            "Adjust length based on your needs",
            "First use may take 20-30 seconds",
          ].map((tip, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.02 }}
              className="flex items-start space-x-3 bg-white/60 dark:bg-gray-800/60 p-4 rounded-2xl"
            >
              <span className="text-blue-600 text-xl">✓</span>
              <span>{tip}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function StatCard({ icon, label, value, gradient }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      className="backdrop-blur-lg bg-white/80 dark:bg-gray-800/80 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all border border-gray-200/50 dark:border-gray-700/50"
    >
      <div className="text-center">
        <div className="text-2xl mb-1">{icon}</div>
        <div
          className={`text-2xl font-bold bg-gradient-to-r ${gradient} bg-clip-text text-transparent mb-1`}
        >
          {value}
        </div>
        <div className="text-xs text-gray-600 dark:text-gray-400">{label}</div>
      </div>
    </motion.div>
  );
}

export default Summarizer;
