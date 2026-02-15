"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { useApp } from "../AppContext";

const CRYING_TEXTS = [
    "Noooo 😭",
    "Think again! 😤",
    "Wrong answer 💀",
    "Are you sure?! 🥺",
    "WHY ARE YOU CHASING IT?? 😭",
    "Fine… I'll just cry 🥲",
    "Please reconsider 🙏",
];

const SCREEN_REACTIONS = [
    "",
    "Really? You clicked NO? 😢",
    "Okay, this is getting personal… 😤",
    "WHY ARE YOU CHASING IT?? 😭😭",
    "Last chance before I embarrass you… 💀",
];

const AUTO_ADVANCE_COUNT = 6;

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


export default function HookScreen() {
    const { goToTest, noAttempts, incrementNo, setSaidYes, mode } = useApp();
    const [noPos, setNoPos] = useState({ x: 0, y: 0 });
    const [isTeleporting, setIsTeleporting] = useState(false);
    const [showSwap, setShowSwap] = useState(false);
    const [isMoved, setIsMoved] = useState(false);
    const [trapped, setTrapped] = useState(false);
    const [celebrating, setCelebrating] = useState(false);
    const [ranAway, setRanAway] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // After enough NO attempts, trap them with YES or YES
    useEffect(() => {
        if (noAttempts >= AUTO_ADVANCE_COUNT && !trapped) {
            setTrapped(true);
        }
    }, [noAttempts, trapped]);

    const scrambleNoButton = useCallback(() => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const btnW = 140;
        const btnH = 50;
        const maxX = rect.width - btnW;
        const maxY = rect.height - btnH;

        // Freeze for 300ms, then teleport
        setIsTeleporting(true);
        setTimeout(() => {
            const newX = Math.random() * maxX - maxX / 2;
            const newY = Math.random() * maxY - maxY / 2;
            setNoPos({ x: newX, y: newY });
            setIsMoved(true);
            setIsTeleporting(false);
            incrementNo();

            // Check if it flew too far (near/off edges)
            const offScreenX = Math.abs(newX) > maxX * 0.4;
            const offScreenY = Math.abs(newY) > maxY * 0.4;
            if (offScreenX || offScreenY) {
                setRanAway(true);
            } else {
                setRanAway(false);
            }

            // Occasionally swap text with YES for 1 frame (150ms)
            if (Math.random() > 0.5) {
                setShowSwap(true);
                setTimeout(() => setShowSwap(false), 150);
            }
        }, 300);
    }, [incrementNo]);

    const handleYes = () => {
        setSaidYes(true);
        setCelebrating(true);
        playCelebrationSound();

        // Mini confetti burst
        confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ["#ff2d75", "#a855f7", "#fbbf24", "#ff6b9d"],
        });

        // Auto-advance after the celebration moment
        setTimeout(() => goToTest(), 2200);
    };

    const question =
        mode === "valentine"
            ? "Will you be my Valentine? 💘"
            : "Ready for a birthday surprise? 🎂";

    // ========== CELEBRATION SCREEN ==========
    if (celebrating) {
        return (
            <div className="screen-container">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.3, 1] }}
                    transition={{ duration: 0.6, times: [0, 0.6, 1] }}
                    style={{
                        fontSize: "7rem",
                        marginBottom: "1.5rem",
                        filter: "drop-shadow(0 0 40px rgba(255, 45, 117, 0.6))",
                    }}
                >
                    {mode === "valentine" ? "💖" : "🎉"}
                </motion.div>

                <motion.h1
                    className="shimmer-text"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{
                        fontSize: "clamp(2rem, 7vw, 3.5rem)",
                        fontWeight: 900,
                        textAlign: "center",
                        marginBottom: "1rem",
                    }}
                >
                    I KNEW IT!
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    style={{
                        color: "var(--text-secondary)",
                        fontSize: "1.15rem",
                        fontWeight: 500,
                        textAlign: "center",
                    }}
                >
                    {mode === "valentine"
                        ? "Now let's see how compatible we really are… 😏"
                        : "Now let's see what makes you so special… ✨"}
                </motion.p>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                    style={{
                        marginTop: "2rem",
                        color: "var(--accent-pink)",
                        fontSize: "0.9rem",
                        fontWeight: 600,
                    }}
                >
                    Loading your test…
                </motion.div>
            </div>
        );
    }

    // ========== MAIN HOOK SCREEN ==========
    return (
        <div ref={containerRef} className="screen-container" style={{ overflow: "hidden" }}>
            {/* Heart animation */}
            <motion.div
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                style={{
                    fontSize: "6rem",
                    animation: "pulse-heart 1.5s ease-in-out infinite",
                    marginBottom: "1.5rem",
                    filter: "drop-shadow(0 0 30px rgba(255, 45, 117, 0.5))",
                }}
            >
                {mode === "valentine" ? "💖" : "🎁"}
            </motion.div>

            {/* Question */}
            <motion.h1
                className="shimmer-text"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                style={{
                    fontSize: "clamp(1.5rem, 5vw, 2.5rem)",
                    fontWeight: 800,
                    textAlign: "center",
                    marginBottom: "2.5rem",
                    lineHeight: 1.3,
                }}
            >
                {question}
            </motion.h1>

            {/* Screen reaction text */}
            <AnimatePresence mode="wait">
                {(ranAway || (noAttempts > 0 && noAttempts < AUTO_ADVANCE_COUNT)) && (
                    <motion.p
                        key={ranAway ? "ran-away" : noAttempts}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        style={{
                            color: "var(--accent-pink)",
                            fontSize: "1.1rem",
                            fontWeight: 600,
                            marginBottom: "1.5rem",
                            textAlign: "center",
                            minHeight: "1.5rem",
                        }}
                    >
                        {ranAway
                            ? "NO button just left the chat 💀 guess you're mine now 😈"
                            : SCREEN_REACTIONS[Math.min(noAttempts, SCREEN_REACTIONS.length - 1)]}
                    </motion.p>
                )}
            </AnimatePresence>

            {/* Buttons */}
            {trapped ? (
                /* TRAPPED: Both buttons are YES — no escape 😈 */
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "1rem",
                    }}
                >
                    <p
                        style={{
                            color: "var(--accent-gold)",
                            fontWeight: 700,
                            fontSize: "1.15rem",
                            marginBottom: "0.5rem",
                        }}
                    >
                        Oops… looks like it&apos;s YES or YES 😏
                    </p>
                    <div style={{ display: "flex", gap: "1.25rem" }}>
                        <motion.button
                            className="btn-primary"
                            onClick={handleYes}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            style={{ fontSize: "1.25rem", padding: "1rem 3rem" }}
                        >
                            YES 💕
                        </motion.button>
                        <motion.button
                            className="btn-primary"
                            onClick={handleYes}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            style={{ fontSize: "1.25rem", padding: "1rem 3rem" }}
                        >
                            YES 💖
                        </motion.button>
                    </div>
                </motion.div>
            ) : (
                <div
                    style={{
                        display: "flex",
                        gap: "1.25rem",
                        alignItems: "center",
                        position: "relative",
                        minHeight: "120px",
                        width: "100%",
                        justifyContent: "center",
                    }}
                >
                    {/* YES button */}
                    <motion.button
                        className="btn-primary"
                        onClick={handleYes}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 }}
                        style={{ fontSize: "1.25rem", padding: "1rem 3rem", zIndex: 2 }}
                    >
                        YES 💕
                    </motion.button>

                    {/* NO button */}
                    <motion.button
                        className="btn-secondary"
                        onMouseEnter={scrambleNoButton}
                        onClick={scrambleNoButton}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{
                            opacity: isTeleporting ? 0.3 : 1,
                            x: isMoved ? noPos.x : 0,
                            y: isMoved ? noPos.y : 0,
                        }}
                        transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 25,
                            opacity: { duration: 0.15 },
                        }}
                        style={{
                            position: isMoved ? "absolute" : "relative",
                            zIndex: 3,
                            fontSize: "1.1rem",
                            padding: "0.875rem 2rem",
                            userSelect: "none",
                        }}
                    >
                        {showSwap ? "YES 💕" : noAttempts === 0 ? "No" : CRYING_TEXTS[Math.min(noAttempts - 1, CRYING_TEXTS.length - 1)]}
                    </motion.button>
                </div>
            )}
        </div>
    );
}
