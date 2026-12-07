"use client";

import React, { useState } from "react";
import {
  KraepelinColumnData,
  KraepelinConfig,
  KraepelinMetrics,
} from "../types";
import { KraepelinConfigCard } from "./kraepelin-config-card";
import { KraepelinTestEngine } from "./kraepelin-test-engine";
import { KraepelinResultView } from "./kraepelin-result-view";
import { KraepelinEvaluator } from "../services/kraepelin-evaluator";
import { submitKraepelinAttemptAction } from "../actions/kraepelin-actions";
import { PracticeSaveStatus, type SaveStatus } from "@/features/quiz/components/practice-save-status";

type TestState = "config" | "active" | "result";

export function KraepelinTestContainer() {
  const [testState, setTestState] = useState<TestState>("config");
  const [activeConfig, setActiveConfig] = useState<KraepelinConfig>({
    mode: "kraepelin",
    columnCount: 10,
    numbersPerColumn: 35,
    secondsPerColumn: 30,
    soundEnabled: true,
  });

  const [metrics, setMetrics] = useState<KraepelinMetrics | null>(null);
  const [earnedXP, setEarnedXP] = useState(0);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [sessionId, setSessionId] = useState("");

  const handleStart = (config: KraepelinConfig) => {
    setSessionId(crypto.randomUUID());
    setEarnedXP(0);
    setSaveStatus("idle");
    setActiveConfig(config);
    setTestState("active");
  };

  const handleComplete = async (completedColumns: KraepelinColumnData[]) => {
    const computedMetrics = KraepelinEvaluator.evaluate(
      completedColumns,
      activeConfig.mode
    );
    setMetrics(computedMetrics);
    setTestState("result");

    await save(computedMetrics);
  };

  const save = async (computedMetrics: KraepelinMetrics) => {
    setSaveStatus("saving");
    try {
      const res = await submitKraepelinAttemptAction({
        id: sessionId,
        totalAnswered: computedMetrics.totalAnswered,
        accuracyPercent: computedMetrics.accuracyPercent,
        columnCount: activeConfig.columnCount,
      });
      setEarnedXP(res.earnedXP);
      setSaveStatus(res.success ? (res.saved === false ? "guest" : "idle") : "failed");
    } catch {
      setSaveStatus("failed");
    }
  };

  const handleCancel = () => {
    setTestState("config");
  };

  const handleRetry = () => {
    setTestState("config");
  };

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6">
      {testState === "config" && (
        <KraepelinConfigCard onStart={handleStart} />
      )}

      {testState === "active" && (
        <KraepelinTestEngine
          config={activeConfig}
          onComplete={handleComplete}
          onCancel={handleCancel}
        />
      )}

      {testState === "result" && metrics && (
        <>
          <PracticeSaveStatus status={saveStatus} onRetry={() => void save(metrics)} />
          <KraepelinResultView metrics={metrics} earnedXP={earnedXP} onRetry={handleRetry} saving={saveStatus === "saving"} />
        </>
      )}
    </div>
  );
}
