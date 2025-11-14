import React, { useState } from "react";
import { enhanceText } from "../utils/api";

function Enhancer({ isDark }) {
  const [inputValue, setInputValue] = useState("");
  const [selectedTone, setSelectedTone] = useState("");
  const [outputValue, setOutputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const tones = [
    { value: "Friendly", label: "Friendly", icon: "😊", desc: "Warm and approachable", color: "from-yellow-400 to-orange-500" },
    { value: "Persuasive", label: "Persuasive", icon: "💡", desc: "Convincing and confident", color: "from-blue-400 to-indigo-500" },
    { value: "Professional", label: "Professional", icon: "💼", desc: "Formal and clear", color: "from-gray-600 to-gray-800" },
    { value: "Luxury", label: "Luxury", icon: "✨", desc: "Elegant and premium", color: "from-purple-400 to-pink-500" },
    { value: "Empathetic", label: "Empathetic", icon: "❤️", desc: "Understanding and caring", color: "from-pink-400 to-red-500" },
  ];

  const handleEnhance = async () => {
    if (!inputValue.trim()) {
      setError("Please enter some text first");
      return;
    }

    if (!selectedTone) {
      setError("Please select a tone");
      return;
    }

    setIsLoading(true);
    setError("");
    setOutputValue("");

    try {
      const result = await enhanceText(inputValue, selectedTone);
      setOutputValue(result);
    } catch (err) {
      console.error("Enhancement error:", err);

      if (err.message.includes("loading")) {
        setError("⏳ AI model is loading. Please wait 20-30 seconds and try again.");
        setOutputValue("Model is warming up... Please retry in a moment.");
      } else if (err.message.includes("fetch")) {
        setError("Network error. Please check your internet connection.");
        setOutputValue("Failed to connect. Check your network and try again.");
      } else {
        setError(`Error: ${err.message}`);
        setOutputValue("Failed to enhance text. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const selectedToneData = tones.find(t => t.value === selectedTone);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
          <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Text Enhancer
          </span>
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Transform your writing with AI-powered tone conversion
        </p>
      </div>

      {/* Tone Selection Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {tones.map((tone) => (
          <button
            key={tone.value}
            onClick={() => setSelectedTone(tone.value)}
            className={`p-6 rounded-xl border-2 transition-all duration-200 transform hover:scale-105 ${
              selectedTone === tone.value
                ? `bg-gradient-to-br ${tone.color} text-white border-transparent shadow-xl scale-105`
                : 'backdrop-blur-md bg-white/70 dark:bg-gray-800/70 border-gray-300 dark:border-gray-600 hover:border-purple-500'
            }`}
          >
            <div className="text-4xl mb-2">{tone.icon}</div>
            <div className={`font-bold text-lg mb-1 ${selectedTone === tone.value ? 'text-white' : 'text-gray-800 dark:text-white'}`}>
              {tone.label}
            </div>
            <div className={`text-sm ${selectedTone === tone.value ? 'text-white/90' : 'text-gray-600 dark:text-gray-400'}`}>
              {tone.desc}
            </div>
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Input */}
        <div className="backdrop-blur-md bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-white flex items-center">
            <span className="mr-2">📝</span>
            Original Text
          </h3>
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Example: Hello, I want to apply for this internship position..."
            className="w-full h-80 p-4 bg-white/50 dark:bg-gray-900/50 border-2 border-gray-300 dark:border-gray-600 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-gray-800 dark:text-white"
          />
        </div>

        {/* Output */}
        <div className="backdrop-blur-md bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center">
              <span className="mr-2">✨</span>
              Enhanced Text
              {selectedToneData && (
                <span className={`ml-3 px-3 py-1 text-sm rounded-full bg-gradient-to-r ${selectedToneData.color} text-white`}>
                  {selectedToneData.icon} {selectedToneData.label}
                </span>
              )}
            </h3>
            {outputValue && !outputValue.includes("warming up") && (
              <button
                onClick={() => navigator.clipboard.writeText(outputValue)}
                className="px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm rounded-lg hover:shadow-lg transform hover:scale-105 transition-all"
              >
                Copy
              </button>
            )}
          </div>
          <div className="w-full h-80 p-4 bg-white/50 dark:bg-gray-900/50 border-2 border-gray-300 dark:border-gray-600 rounded-xl overflow-y-auto text-gray-800 dark:text-white">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="spinner w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-gray-600 dark:text-gray-400">Enhancing your text...</p>
                </div>
              </div>
            ) : outputValue ? (
              <div className="whitespace-pre-wrap">{outputValue}</div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500 text-center">
                <div>
                  <div className="text-4xl mb-2">🎨</div>
                  <p>Enhanced text will appear here</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="flex justify-center mb-8">
        <button
          onClick={handleEnhance}
          disabled={isLoading || !inputValue.trim() || !selectedTone}
          className="px-12 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-lg font-bold rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Enhancing..." : "Enhance Text"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-8 p-4 backdrop-blur-md bg-yellow-50/70 dark:bg-yellow-900/20 border-l-4 border-yellow-500 rounded-lg">
          <p className="text-yellow-700 dark:text-yellow-400 font-medium">{error}</p>
        </div>
      )}

      {/* Tips */}
      <div className="backdrop-blur-md bg-blue-50/70 dark:bg-blue-900/20 rounded-2xl p-6">
        <h4 className="font-bold text-lg mb-3 text-gray-800 dark:text-white">💡 Pro Tips:</h4>
        <ul className="space-y-2 text-gray-700 dark:text-gray-300">
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Keep your input text concise (1-3 sentences work best)</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>First use may take 20-30 seconds as the AI model loads</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Try different tones to find the perfect fit for your audience</span>
          </li>
        </ul>
      </div>
    </div>
  );
}

export default Enhancer;
