"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { useApp } from "../AppContext";

const VALENTINE_FALLBACK = [
    "From the very first moment, I knew you were different.",
    "Every laugh, every look, every quiet moment together…",
    "It all means the world to me.",
    "You are my favorite notification,",
    "my best good morning,",
    "and my reason to smile for absolutely no reason.",
    "I love you more than words on a screen could ever say. 💖",
];

const BIRTHDAY_FALLBACK = [
    "On this special day, I want you to know something.",
    "You are genuinely incredible.",
    "You light up every room you walk into,",
    "you make everyone around you better,",
    "and the world is more beautiful because you exist.",
    "Happy birthday to the most amazing person I know. 🎂",
    "Here's to another year of you being extraordinary. ✨",
];

// Synthesize a happy "Tada!" sound (C5 - E5 - G5 - C6)
function playCelebrationSound() {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.1);

        gain.gain.setValueAtTime(0.1, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.5);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.5);
    });
}

function fireConfetti() {
    const duration = 4000;
    const end = Date.now() + duration;

    const frame = () => {
        confetti({
            particleCount: 3,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 0.7 },
            colors: ["#ff2d75", "#a855f7", "#fbbf24", "#ff6b9d"],
        });
        confetti({
            particleCount: 3,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.7 },
            colors: ["#ff2d75", "#a855f7", "#fbbf24", "#ff6b9d"],
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    };
    frame();
}

function speakText(text: string) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    utterance.pitch = 1.1;
    utterance.volume = 1;

    // Try to pick a nice voice
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
        (v) =>
            v.name.includes("Samantha") ||
            v.name.includes("Google UK English Female") ||
            v.name.includes("Microsoft Zira") ||
            v.lang.startsWith("en")
    );
    if (preferred) utterance.voice = preferred;

    window.speechSynthesis.speak(utterance);
}

export default function AmbushScreen() {
    const { mode, saidYes, toggleMode, reset } = useApp();
    const [showVoiceOverlay, setShowVoiceOverlay] = useState(true);
    const [revealedLines, setRevealedLines] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const [confettiFired, setConfettiFired] = useState(false);
    const [voiceStarted, setVoiceStarted] = useState(false);
    const [aiLines, setAiLines] = useState<string[] | null>(null);
    const [isGenerating, setIsGenerating] = useState(true);
    const revealTimerRef = useRef<NodeJS.Timeout | null>(null);

    const fallback = mode === "valentine" ? VALENTINE_FALLBACK : BIRTHDAY_FALLBACK;
    const lines = aiLines && aiLines.length > 0 ? aiLines : fallback;
    const fullText = lines.join(" ");

    const compatScore = saidYes ? "99.97" : "98.64";

    // Fetch AI-generated text on mount
    useEffect(() => {
        let cancelled = false;
        setIsGenerating(true);

        fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode }),
        })
            .then((res) => res.json())
            .then((data) => {
                if (!cancelled && data.lines && data.lines.length > 0) {
                    setAiLines(data.lines);
                }
            })
            .catch(() => {
                // Silently fall back to hardcoded text
            })
            .finally(() => {
                if (!cancelled) setIsGenerating(false);
            });

        return () => {
            cancelled = true;
        };
    }, [mode]);

    const startReveal = useCallback(() => {
        setShowVoiceOverlay(false);
        setShowResult(true);

        // Fire confetti immediately
        if (!confettiFired) {
            fireConfetti();
            playCelebrationSound();
            setConfettiFired(true);
        }

        // Staggered line reveal
        let lineIdx = 0;
        const revealNext = () => {
            lineIdx++;
            setRevealedLines(lineIdx);

            // Start voice after line 2 for emotional tension
            if (lineIdx === 2 && !voiceStarted) {
                speakText(fullText);
                setVoiceStarted(true);
            }

            if (lineIdx < lines.length) {
                revealTimerRef.current = setTimeout(revealNext, 700);
            }
        };

        // First line appears after a short beat
        revealTimerRef.current = setTimeout(revealNext, 500);
    }, [confettiFired, voiceStarted, fullText, lines.length]);

    useEffect(() => {
        return () => {
            if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
            if (typeof window !== "undefined") window.speechSynthesis?.cancel();
        };
    }, []);

    const handleShare = async () => {
        const shareText = `This app embarrassed me 😭 try it yourself → ${window.location.href}`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: "Nuclear Combo 💘",
                    text: shareText,
                    url: window.location.href,
                });
            } catch {
                // User cancelled
            }
        } else {
            await navigator.clipboard.writeText(shareText);
            alert("Copied to clipboard! 📋");
        }

        // bonus confetti on share
        fireConfetti();
    };

    return (
        <div className="screen-container">
            {/* Voice overlay - tap to begin */}
            <AnimatePresence>
                {showVoiceOverlay && (
                    <motion.div
                        className="voice-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={isGenerating ? undefined : startReveal}
                        style={{ cursor: isGenerating ? "wait" : "pointer" }}
                    >
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.2, type: "spring" }}
                            style={{ textAlign: "center" }}
                        >
                            <div
                                style={{
                                    fontSize: "4rem",
                                    marginBottom: "1rem",
                                    animation: isGenerating
                                        ? "spin-slow 2s linear infinite"
                                        : "pulse-heart 1.5s ease-in-out infinite",
                                }}
                            >
                                {isGenerating ? "✨" : "🔊"}
                            </div>
                            <p
                                style={{
                                    color: "var(--accent-pink)",
                                    fontWeight: 700,
                                    fontSize: "1.4rem",
                                    marginBottom: "0.5rem",
                                }}
                            >
                                {isGenerating
                                    ? "Crafting something special for you…"
                                    : "Tap to hear the result"}
                            </p>
                            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                                {isGenerating
                                    ? "Our AI poet is writing… 🖊️"
                                    : "Turn your volume up 🎧"}
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Result card */}
            {showResult && (
                <motion.div
                    className="glow-card"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    style={{
                        padding: "2.5rem 2rem",
                        maxWidth: "480px",
                        width: "100%",
                        textAlign: "center",
                    }}
                >
                    {/* Score */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <p
                            style={{
                                color: "var(--text-secondary)",
                                fontSize: "0.8rem",
                                fontWeight: 600,
                                textTransform: "uppercase",
                                letterSpacing: "0.15em",
                                marginBottom: "0.5rem",
                            }}
                        >
                            {mode === "valentine" ? "Compatibility Result" : "Birthday Analysis Complete"}
                        </p>
                        <h2
                            className="shimmer-text"
                            style={{
                                fontSize: "3rem",
                                fontWeight: 900,
                                marginBottom: "0.25rem",
                            }}
                        >
                            {compatScore}%
                        </h2>
                        <p
                            style={{
                                color: "var(--accent-gold)",
                                fontWeight: 700,
                                fontSize: "1.1rem",
                                marginBottom: "0.5rem",
                            }}
                        >
                            {mode === "valentine" ? "Compatible 💘" : "Incredible 🎉"}
                        </p>
                        <p
                            style={{
                                color: "var(--text-secondary)",
                                fontSize: "0.75rem",
                                marginBottom: "0.25rem",
                            }}
                        >
                            Certified by the International Love Association™
                        </p>
                        <p
                            style={{
                                color: "var(--text-secondary)",
                                fontSize: "0.7rem",
                                opacity: 0.6,
                                marginBottom: "1.5rem",
                            }}
                        >
                            Calculation time: 4.83 seconds | Confidence interval: ±0.02%
                        </p>
                    </motion.div>

                    {/* Emotional text - staggered reveal */}
                    <div style={{ marginBottom: "2rem", minHeight: "180px" }}>
                        {lines.map((line, i) => (
                            <AnimatePresence key={i}>
                                {i < revealedLines && (
                                    <motion.p
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.5 }}
                                        style={{
                                            color: "var(--text-primary)",
                                            fontSize: "1.05rem",
                                            lineHeight: 1.7,
                                            fontWeight: 500,
                                            marginBottom: "0.25rem",
                                        }}
                                    >
                                        {line}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        ))}
                    </div>

                    {/* Actions (only show after all lines revealed) */}
                    <AnimatePresence>
                        {revealedLines >= lines.length && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "0.75rem",
                                    alignItems: "center",
                                }}
                            >
                                <button className="btn-primary" onClick={handleShare} style={{ width: "100%" }}>
                                    Share This 💌
                                </button>

                                <button
                                    className="btn-secondary"
                                    onClick={() => {
                                        fireConfetti();
                                        playCelebrationSound();
                                    }}
                                    style={{ width: "100%" }}
                                >
                                    More Confetti! 🎉
                                </button>

                                <div
                                    style={{
                                        display: "flex",
                                        gap: "0.75rem",
                                        width: "100%",
                                        marginTop: "0.5rem",
                                    }}
                                >
                                    <button
                                        className="btn-secondary"
                                        onClick={toggleMode}
                                        style={{ flex: 1, fontSize: "0.85rem", padding: "0.75rem 1rem" }}
                                    >
                                        {mode === "valentine" ? "🎂 Birthday Mode" : "💘 Valentine Mode"}
                                    </button>
                                    <button
                                        className="btn-secondary"
                                        onClick={() => {
                                            window.speechSynthesis?.cancel();
                                            reset();
                                        }}
                                        style={{ flex: 1, fontSize: "0.85rem", padding: "0.75rem 1rem" }}
                                    >
                                        🔄 Play Again
                                    </button>
                                </div>

                                {/* Fake disclaimer */}
                                <p className="disclaimer" style={{ marginTop: "1rem" }}>
                                    * Results generated by proprietary LoveEngine™ AI (patent pending). Not responsible
                                    for excessive blushing, uncontrollable smiling, or spontaneous declarations of
                                    love. By viewing this result you agree to be adorable forever.
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            )}
        </div>
    );
}
