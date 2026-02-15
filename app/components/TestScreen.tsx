"use client";

import React, { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../AppContext";

interface Question {
    question: string;
    choices: { emoji: string; label: string }[];
}

const QUESTIONS: Question[] = [
    {
        question: "How much do you think about me? 🤔",
        choices: [
            { emoji: "💭", label: "Sometimes" },
            { emoji: "💕", label: "A lot" },
            { emoji: "🧠💥", label: "24/7 honestly" },
            { emoji: "🫠", label: "I can't stop send help" },
        ],
    },
    {
        question: "Pick our perfect date 🌙",
        choices: [
            { emoji: "🎬", label: "Movie night" },
            { emoji: "🌅", label: "Sunset walk" },
            { emoji: "🍕", label: "Pizza & chill" },
            { emoji: "✈️", label: "Surprise trip" },
        ],
    },
    {
        question: "What's my best quality? ✨",
        choices: [
            { emoji: "😂", label: "Your humor" },
            { emoji: "🫶", label: "Your kindness" },
            { emoji: "🔥", label: "Your vibes" },
            { emoji: "🤯", label: "Everything tbh" },
        ],
    },
    {
        question: "If I were a snack, I'd be…? 🍬",
        choices: [
            { emoji: "🍫", label: "Chocolate" },
            { emoji: "🍰", label: "Cheesecake" },
            { emoji: "🍓", label: "Strawberry" },
            { emoji: "🌶️", label: "Spicy chips" },
        ],
    },
    {
        question: "How would you rate us? ⭐",
        choices: [
            { emoji: "⭐⭐⭐", label: "Great" },
            { emoji: "⭐⭐⭐⭐", label: "Amazing" },
            { emoji: "⭐⭐⭐⭐⭐", label: "Unmatched" },
            { emoji: "💎", label: "Off the charts" },
        ],
    },
];

export default function TestScreen() {
    const { testAnswers, setAnswer, goToAmbush, mode } = useApp();
    const [currentQ, setCurrentQ] = useState(0);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analyzeProgress, setAnalyzeProgress] = useState(0);
    const [analyzeText, setAnalyzeText] = useState("Initializing love algorithm…");

    const totalQuestions = QUESTIONS.length;
    const progressPercent = ((currentQ) / totalQuestions) * 100;

    const handleChoice = useCallback(
        (choiceIdx: number) => {
            setAnswer(currentQ, choiceIdx);
            // slight delay before next question
            setTimeout(() => {
                if (currentQ < totalQuestions - 1) {
                    setCurrentQ((q) => q + 1);
                } else {
                    // Start analysis
                    setIsAnalyzing(true);
                }
            }, 400);
        },
        [currentQ, totalQuestions, setAnswer]
    );

    // Fake analysis timer
    useEffect(() => {
        if (!isAnalyzing) return;

        const texts = [
            "Initializing love algorithm…",
            "Scanning emotional wavelengths…",
            "Cross-referencing heart data…",
            "Checking compatibility matrix…",
            "Almost there… recalibrating feelings…",
            "Final calculations…",
        ];

        let idx = 0;
        const textInterval = setInterval(() => {
            idx = Math.min(idx + 1, texts.length - 1);
            setAnalyzeText(texts[idx]);
        }, 700);

        const progressInterval = setInterval(() => {
            setAnalyzeProgress((p) => {
                if (p >= 100) return 100;
                return p + Math.random() * 8 + 2;
            });
        }, 200);

        const finishTimeout = setTimeout(() => {
            goToAmbush();
        }, 4500);

        return () => {
            clearInterval(textInterval);
            clearInterval(progressInterval);
            clearTimeout(finishTimeout);
        };
    }, [isAnalyzing, goToAmbush]);

    if (isAnalyzing) {
        return (
            <div className="screen-container">
                <motion.div
                    className="glow-card"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{
                        padding: "3rem 2.5rem",
                        textAlign: "center",
                        maxWidth: "420px",
                        width: "100%",
                    }}
                >
                    {/* Spinning loader */}
                    <motion.div
                        style={{
                            fontSize: "3rem",
                            marginBottom: "1.5rem",
                            animation: "spin-slow 2s linear infinite",
                            display: "inline-block",
                        }}
                    >
                        🔬
                    </motion.div>

                    <p
                        style={{
                            color: "var(--accent-pink)",
                            fontWeight: 700,
                            fontSize: "1.2rem",
                            marginBottom: "1.5rem",
                        }}
                    >
                        {analyzeText}
                    </p>

                    <div className="progress-bar-track" style={{ marginBottom: "1rem" }}>
                        <div
                            className="progress-bar-fill"
                            style={{ width: `${Math.min(analyzeProgress, 100)}%` }}
                        />
                    </div>

                    <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                        {analyzeProgress.toFixed(2)}% complete
                    </p>
                </motion.div>
            </div>
        );
    }

    const q = QUESTIONS[currentQ];

    return (
        <div className="screen-container">
            <motion.div
                key="test-card"
                className="glow-card"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                    padding: "2.5rem 2rem",
                    maxWidth: "480px",
                    width: "100%",
                }}
            >
                {/* Header */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "0.75rem",
                    }}
                >
                    <span style={{ color: "var(--text-secondary)", fontSize: "0.8rem", fontWeight: 600 }}>
                        {mode === "valentine" ? "❤️ Compatibility Test" : "🎂 Birthday Analysis"}
                    </span>
                    <span style={{ color: "var(--accent-gold)", fontSize: "0.8rem", fontWeight: 700 }}>
                        {currentQ + 1}/{totalQuestions}
                    </span>
                </div>

                {/* Progress bar */}
                <div className="progress-bar-track" style={{ marginBottom: "2rem" }}>
                    <div
                        className="progress-bar-fill"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>

                {/* Question */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentQ}
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -30 }}
                        transition={{ duration: 0.3 }}
                    >
                        <h2
                            style={{
                                fontSize: "1.35rem",
                                fontWeight: 700,
                                marginBottom: "1.5rem",
                                lineHeight: 1.4,
                            }}
                        >
                            {q.question}
                        </h2>

                        {/* Choices */}
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "0.75rem",
                            }}
                        >
                            {q.choices.map((choice, idx) => (
                                <motion.button
                                    key={idx}
                                    className={`choice-card ${testAnswers[currentQ] === idx ? "selected" : ""}`}
                                    onClick={() => handleChoice(idx)}
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                >
                                    <span style={{ fontSize: "1.5rem", display: "block", marginBottom: "0.25rem" }}>
                                        {choice.emoji}
                                    </span>
                                    <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{choice.label}</span>
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* Fake precision footer */}
                <p
                    style={{
                        marginTop: "1.5rem",
                        color: "var(--text-secondary)",
                        fontSize: "0.7rem",
                        textAlign: "center",
                        opacity: 0.5,
                    }}
                >
                    Powered by Advanced Emotional Intelligence v4.2.0
                </p>
            </motion.div>
        </div>
    );
}
