"use client";

import React from "react";
import { AppProvider, useApp } from "./AppContext";
import FloatingParticles from "./components/FloatingParticles";
import HookScreen from "./components/HookScreen";
import TestScreen from "./components/TestScreen";
import AmbushScreen from "./components/AmbushScreen";
import { AnimatePresence, motion } from "framer-motion";

function ActRouter() {
  const { currentAct } = useApp();

  return (
    <AnimatePresence mode="wait">
      {currentAct === "hook" && (
        <motion.div
          key="hook"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.4 }}
        >
          <HookScreen />
        </motion.div>
      )}
      {currentAct === "test" && (
        <motion.div
          key="test"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.4 }}
        >
          <TestScreen />
        </motion.div>
      )}
      {currentAct === "ambush" && (
        <motion.div
          key="ambush"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <AmbushScreen />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Home() {
  return (
    <AppProvider>
      <FloatingParticles />
      <ActRouter />
    </AppProvider>
  );
}
