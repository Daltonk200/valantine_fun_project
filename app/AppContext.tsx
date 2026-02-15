"use client";

import React, { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export type Act = "hook" | "test" | "ambush";
export type AppMode = "valentine" | "birthday";

interface AppState {
    currentAct: Act;
    noAttempts: number;
    testAnswers: (number | null)[];
    mode: AppMode;
    saidYes: boolean;
    goToTest: () => void;
    goToAmbush: () => void;
    reset: () => void;
    incrementNo: () => void;
    setAnswer: (questionIdx: number, choiceIdx: number) => void;
    toggleMode: () => void;
    setSaidYes: (v: boolean) => void;
}

const AppContext = createContext<AppState | null>(null);

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error("useApp must be used within AppProvider");
    return ctx;
}

export function AppProvider({ children }: { children: ReactNode }) {
    const [currentAct, setCurrentAct] = useState<Act>("hook");
    const [noAttempts, setNoAttempts] = useState(0);
    const [testAnswers, setTestAnswers] = useState<(number | null)[]>([null, null, null, null, null]);
    const [mode, setMode] = useState<AppMode>("valentine");
    const [saidYes, setSaidYes] = useState(false);

    const goToTest = useCallback(() => setCurrentAct("test"), []);
    const goToAmbush = useCallback(() => setCurrentAct("ambush"), []);
    const reset = useCallback(() => {
        setCurrentAct("hook");
        setNoAttempts(0);
        setTestAnswers([null, null, null, null, null]);
        setSaidYes(false);
    }, []);

    const incrementNo = useCallback(() => setNoAttempts((n) => n + 1), []);

    const setAnswer = useCallback((questionIdx: number, choiceIdx: number) => {
        setTestAnswers((prev) => {
            const next = [...prev];
            next[questionIdx] = choiceIdx;
            return next;
        });
    }, []);

    const toggleMode = useCallback(() => {
        setMode((m) => (m === "valentine" ? "birthday" : "valentine"));
    }, []);

    return (
        <AppContext.Provider
            value={{
                currentAct,
                noAttempts,
                testAnswers,
                mode,
                saidYes,
                goToTest,
                goToAmbush,
                reset,
                incrementNo,
                setAnswer,
                toggleMode,
                setSaidYes,
            }}
        >
            {children}
        </AppContext.Provider>
    );
}
