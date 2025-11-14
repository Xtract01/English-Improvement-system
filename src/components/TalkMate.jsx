import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { FiMic, FiVolume2, FiRefreshCw, FiMessageCircle } from "react-icons/fi";
import toast from "react-hot-toast";
import { chatWithTalkMate, resetChat } from "../utils/api";

function VoiceChat({ isDark }) {
  const [messages, setMessages] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const recognitionRef = useRef(null);
  const synthRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event) => {
        const current = event.resultIndex;
        const transcriptText = event.results[current][0].transcript;
        setTranscript(transcriptText);

        if (event.results[current].isFinal) {
          handleVoiceMessage(transcriptText);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
        if (event.error === "no-speech") {
          toast.error("No speech detected. Please try again.");
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    synthRef.current = window.speechSynthesis;

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      if (synthRef.current) synthRef.current.cancel();
    };
  }, []);

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const startListening = () => {
    if (!recognitionRef.current) {
      toast.error("Speech recognition not supported. Use Chrome or Edge.");
      return;
    }
    setTranscript("");
    setIsListening(true);
    recognitionRef.current.start();
    toast.success("Listening... Start speaking!");
  };

  const stopListening = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setIsListening(false);
  };

  const speak = (text) => {
    if (!synthRef.current) return;
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
  };

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
      toast.success("Audio stopped");
    }
  };

  const handleVoiceMessage = async (text) => {
    if (!text.trim()) return;

    const userMessage = {
      type: "user",
      text: text,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setTranscript("");
    setIsLoading(true);

    try {
      const response = await chatWithTalkMate(text);

      const aiMessage = {
        type: "ai",
        reply: response.reply,
        corrections: response.corrections,
        tip: response.tip,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, aiMessage]);
      speak(response.reply);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage = {
        type: "error",
        text:
          error.message || "Sorry, I had trouble processing that. Try again!",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, errorMessage]);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async () => {
    try {
      await resetChat();
      setMessages([]);
      setTranscript("");
      stopSpeaking();
      toast.success("Conversation reset!");
    } catch (error) {
      toast.error("Failed to reset conversation");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      <div className="text-center mb-10">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="inline-block mb-4 px-5 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-full"
        >
          <span className="text-sm font-semibold text-blue-700 dark:text-blue-300 flex items-center space-x-2">
            <FiMic className="w-4 h-4" />
            <span>Real-Time Voice Practice</span>
          </span>
        </motion.div>
        <h1 className="text-5xl md:text-6xl font-extrabold mb-4">
          <span className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 bg-clip-text text-transparent">
            Voice Practice
          </span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-2">
          Practice English with Real-Time AI Conversation
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Speak naturally • Get instant feedback • Improve fluency
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="backdrop-blur-lg bg-white/80 dark:bg-gray-800/80 rounded-3xl shadow-xl p-8 mb-8 border border-gray-200/50 dark:border-gray-700/50"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            {isListening && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center space-x-3 text-red-600 text-lg"
              >
                <div className="relative">
                  <div className="w-4 h-4 bg-red-600 rounded-full animate-pulse"></div>
                  <div className="absolute inset-0 w-4 h-4 bg-red-600 rounded-full animate-ping"></div>
                </div>
                <span className="font-bold">Listening...</span>
              </motion.div>
            )}
            {isSpeaking && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center space-x-3 text-blue-600 text-lg"
              >
                <FiVolume2 className="w-5 h-5 animate-pulse" />
                <span className="font-bold">Speaking...</span>
              </motion.div>
            )}
            {!isListening && !isSpeaking && (
              <span className="text-gray-500 text-lg font-medium flex items-center space-x-2">
                <FiMessageCircle className="w-5 h-5" />
                <span>Ready to chat</span>
              </span>
            )}
          </div>

          <div className="flex space-x-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={stopSpeaking}
              disabled={!isSpeaking}
              className="flex items-center space-x-2 px-5 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
            >
              <FiVolume2 className="w-4 h-4" />
              <span>Stop Audio</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleReset}
              disabled={isLoading || messages.length === 0}
              className="flex items-center space-x-2 px-5 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-2xl font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <FiRefreshCw className="w-4 h-4" />
              <span>Reset</span>
            </motion.button>
          </div>
        </div>

        {transcript && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-5 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-2xl border-2 border-blue-400 dark:border-blue-600 shadow-lg"
          >
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 font-semibold">
              You're saying:
            </p>
            <p className="text-xl text-blue-700 dark:text-blue-300 font-bold">
              {transcript}
            </p>
          </motion.div>
        )}
      </motion.div>

      <div className="flex flex-col items-center mb-10">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={isListening ? stopListening : startListening}
          disabled={isLoading || isSpeaking}
          className={`relative w-40 h-40 rounded-full text-white font-bold text-2xl shadow-2xl transform transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
            isListening
              ? "bg-gradient-to-br from-red-500 to-red-700 animate-pulse"
              : "bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-500"
          }`}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            {isListening ? (
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
              >
                <FiMic className="w-16 h-16" />
              </motion.div>
            ) : (
              <FiMic className="w-16 h-16" />
            )}
          </div>
          {isListening && (
            <div className="absolute inset-0 border-4 border-red-400 rounded-full animate-ping"></div>
          )}
        </motion.button>

        <p className="text-center text-lg text-gray-600 dark:text-gray-400 font-semibold mt-6">
          {isListening
            ? "🎙️ Listening... Speak now!"
            : "Click the microphone to start speaking"}
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="backdrop-blur-lg bg-white/80 dark:bg-gray-800/80 rounded-3xl shadow-xl p-8 mb-8 border border-gray-200/50 dark:border-gray-700/50"
      >
        <h3 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white flex items-center">
          <FiMessageCircle className="w-6 h-6 mr-3" />
          Conversation History
        </h3>
        <div
          ref={messagesContainerRef}
          className="h-[500px] overflow-y-auto space-y-5"
        >
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-center">
              <div>
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="text-8xl mb-6"
                >
                  🎤
                </motion.div>
                <h3 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">
                  Start Your Conversation!
                </h3>
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  Click the microphone and speak in English
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                  AI will respond with voice and provide instant feedback
                </p>
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: msg.type === "user" ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  {msg.type === "user" && (
                    <div className="flex justify-end mb-5">
                      <div className="max-w-[75%]">
                        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-3xl rounded-tr-md px-6 py-4 shadow-xl">
                          <p className="text-lg leading-relaxed">{msg.text}</p>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-right">
                          {msg.timestamp}
                        </p>
                      </div>
                    </div>
                  )}

                  {msg.type === "ai" && (
                    <div className="flex justify-start mb-5">
                      <div className="max-w-[85%]">
                        <div className="bg-gray-100 dark:bg-gray-700 rounded-3xl rounded-tl-md px-6 py-5 shadow-xl">
                          <p className="text-lg text-gray-800 dark:text-white leading-relaxed mb-4 flex items-start">
                            <FiVolume2 className="w-5 h-5 mr-2 mt-1 flex-shrink-0 text-blue-500" />
                            <span>{msg.reply}</span>
                          </p>

                          {msg.corrections &&
                            msg.corrections !== "No mistakes found" && (
                              <div className="mt-4 pt-4 border-t-2 border-gray-300 dark:border-gray-600">
                                <div className="space-y-3">
                                  <div className="flex items-start space-x-3 bg-green-50 dark:bg-green-900/20 p-4 rounded-2xl">
                                    <span className="text-green-600 dark:text-green-400 text-2xl">
                                      ✓
                                    </span>
                                    <div className="flex-1">
                                      <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                                        Corrected:
                                      </p>
                                      <p className="text-base text-green-700 dark:text-green-400 font-mono bg-green-100 dark:bg-green-900/30 px-4 py-2 rounded-xl">
                                        {msg.corrections}
                                      </p>
                                    </div>
                                  </div>

                                  {msg.tip &&
                                    msg.tip !== "No mistakes found" && (
                                      <div className="flex items-start space-x-3 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl">
                                        <span className="text-blue-600 dark:text-blue-400 text-2xl">
                                          💡
                                        </span>
                                        <div className="flex-1">
                                          <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                                            Learning Tip:
                                          </p>
                                          <p className="text-base text-gray-600 dark:text-gray-400 italic">
                                            {msg.tip}
                                          </p>
                                        </div>
                                      </div>
                                    )}
                                </div>
                              </div>
                            )}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                          {msg.timestamp}
                        </p>
                      </div>
                    </div>
                  )}

                  {msg.type === "error" && (
                    <div className="flex justify-center mb-5">
                      <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-400 dark:border-red-700 rounded-2xl px-6 py-4 max-w-md shadow-lg">
                        <p className="text-base text-red-700 dark:text-red-400 font-semibold">
                          ⚠️ {msg.text}
                        </p>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start mb-5"
                >
                  <div className="bg-gray-100 dark:bg-gray-700 rounded-3xl rounded-tl-md px-6 py-5 shadow-xl">
                    <div className="flex items-center space-x-3">
                      <div className="flex space-x-2">
                        <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce"></div>
                        <div
                          className="w-3 h-3 bg-blue-400 rounded-full animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        ></div>
                        <div
                          className="w-3 h-3 bg-blue-400 rounded-full animate-bounce"
                          style={{ animationDelay: "0.4s" }}
                        ></div>
                      </div>
                      <span className="text-base text-gray-500 font-medium">
                        AI is thinking...
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="backdrop-blur-lg bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-3xl p-8 shadow-xl border border-blue-200/50 dark:border-blue-700/50"
      >
        <h4 className="font-bold text-2xl mb-6 text-gray-800 dark:text-white flex items-center">
          <span className="mr-3 text-3xl">💡</span>
          How to Use Voice Practice
        </h4>
        <div className="grid md:grid-cols-2 gap-5 text-base text-gray-700 dark:text-gray-300">
          {[
            "Click the microphone and start speaking clearly",
            "AI responds instantly with voice and text",
            "Get real-time grammar corrections and tips",
            "Works best in Chrome or Edge browsers",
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

export default VoiceChat;
