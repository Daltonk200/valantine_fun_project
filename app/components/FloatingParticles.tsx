"use client";

import React, { useEffect, useState } from "react";

const EMOJIS = ["💕", "✨", "💖", "🌸", "💗", "🦋", "💫", "🌹"];

interface Particle {
    id: number;
    emoji: string;
    left: number;
    size: number;
    duration: number;
    delay: number;
}

export default function FloatingParticles() {
    const [particles, setParticles] = useState<Particle[]>([]);

    useEffect(() => {
        const p: Particle[] = Array.from({ length: 18 }, (_, i) => ({
            id: i,
            emoji: EMOJIS[i % EMOJIS.length],
            left: Math.random() * 100,
            size: 12 + Math.random() * 16,
            duration: 8 + Math.random() * 12,
            delay: Math.random() * 10,
        }));
        setParticles(p);
    }, []);

    return (
        <>
            {particles.map((p) => (
                <span
                    key={p.id}
                    className="particle"
                    style={{
                        left: `${p.left}%`,
                        fontSize: `${p.size}px`,
                        animationDuration: `${p.duration}s`,
                        animationDelay: `${p.delay}s`,
                    }}
                >
                    {p.emoji}
                </span>
            ))}
        </>
    );
}
