"use client";

import { useState, useCallback, useMemo } from "react";
import { Header } from "@/components/header";
import { ActionBar, RefactoringMode } from "@/components/action-bar";
import { CodeEditor } from "@/components/code-editor";
import { DiffViewer } from "@/components/diff-viewer";
import { AnalysisPanel } from "@/components/analysis-panel";
import { EmptyStateOverlay } from "@/components/empty-state";
import { StatusBar } from "@/components/status-bar";
import { toast } from "sonner";

const DEFAULT_CODE = "";

interface RefactorResult {
  refactoredCode: string;
  explanation: string;
  changeCount?: number;
  severity?: "low" | "medium" | "high";
}

export default function Home() {
  const [code, setCode] = useState<string>(DEFAULT_CODE);
  const [result, setResult] = useState<RefactorResult | null>(null);
  const [mode, setMode] = useState<RefactoringMode>("optimize");
  const [language, setLanguage] = useState<string>("javascript");
  const [isLoading, setIsLoading] = useState(false);
  const [showDiff, setShowDiff] = useState(false);
  const [renderSideBySide, setRenderSideBySide] = useState(true);
  // Overlay is visible only when code is empty
  const [overlayDismissed, setOverlayDismissed] = useState(false);
  const isEmpty = !code || code.trim().length === 0;

  const showOverlay = isEmpty && !overlayDismissed;

  // Compute stats from current code
  const codeStats = useMemo(() => {
    const activeCode = showDiff && result ? result.refactoredCode : code;
    return {
      lineCount: activeCode ? activeCode.split("\n").length : 0,
      charCount: activeCode ? activeCode.length : 0,
    };
  }, [code, result, showDiff]);


  const handleRefactor = useCallback(async () => {
    if (isEmpty) {
      toast.error("Please paste some code first.");
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/refactor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, mode, language }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to refactor code.");
      }

      if (!data.refactoredCode) {
        throw new Error("Received empty response from AI. Please try again.");
      }

      setResult(data);
      setShowDiff(true);
      toast.success("Refactoring complete!", {
        description: `${data.changeCount ?? "Several"} change${data.changeCount === 1 ? "" : "s"} applied.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "An unexpected error occurred.";
      toast.error("Refactoring failed", { description: message });
    } finally {
      setIsLoading(false);
    }
  }, [code, mode, language, isEmpty]);

  const handleAcceptChanges = useCallback(() => {
    if (!result) return;
    setCode(result.refactoredCode);
    setShowDiff(false);
    setResult(null);
    toast.success("Changes accepted.");
  }, [result]);

  const handleRejectChanges = useCallback(() => {
    setShowDiff(false);
    setResult(null);
    toast.info("Changes rejected.");
  }, []);

  const handleExport = useCallback(() => {
    const activeCode = showDiff && result ? result.refactoredCode : code;
    if (!activeCode) return;

    const extensionMap: Record<string, string> = {
      javascript: "js",
      typescript: "ts",
      python: "py",
      java: "java",
      go: "go",
      rust: "rs",
      cpp: "cpp",
      csharp: "cs",
      php: "php",
      ruby: "rb",
    };

    const ext = extensionMap[language] || "txt";
    const blob = new Blob([activeCode], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `refactored.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Code exported.");
  }, [code, result, showDiff, language]);

  const handleCodeChange = useCallback(
    (newVal = "") => {
      setCode(newVal);
      if (newVal.trim().length > 0) {
        setOverlayDismissed(true); // hide overlay once there's real content
      } else {
        setOverlayDismissed(false); // show overlay again if editor is cleared
      }
      // If user edits code while in diff mode, exit diff mode
      if (showDiff) {
        setShowDiff(false);
        setResult(null);
      }
    },
    [showDiff]
  );

  // Monaco language for diff — TypeScript mode should render as ts
  const editorLanguage =
    mode === "typescript" && showDiff ? "typescript" : language;

  return (
    <div className="flex flex-col h-screen w-full bg-background overflow-hidden">
      <Header
        onExport={handleExport}
        hasCode={!isEmpty}
      />

      <ActionBar
        mode={mode}
        setMode={setMode}
        language={language}
        setLanguage={setLanguage}
        onRefactor={handleRefactor}
        isLoading={isLoading}
      />

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Editor / Diff Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Section label */}
          <div className="flex items-center justify-between px-4 pt-3 pb-2 shrink-0">
            <span className="text-xs font-medium text-muted-foreground">
              {showDiff ? "Review Changes" : "Code Editor"}
            </span>
            {showDiff && result && (
              <span className="text-xs text-muted-foreground">
                Review the AI&apos;s changes below — accept or reject when ready.
              </span>
            )}
          </div>

          {/* Editor Pane — always mounted so Monaco is ready */}
          <div className="flex-1 mx-4 mb-0 min-h-0 overflow-hidden rounded-md border border-border/70 shadow-sm relative">
            {showDiff && result ? (
              <DiffViewer
                original={code}
                modified={result.refactoredCode}
                renderSideBySide={renderSideBySide}
                language={editorLanguage}
              />
            ) : (
              <CodeEditor
                value={code}
                onChange={handleCodeChange}
                language={language}
              />
            )}

            {/* Empty state overlay — sits above editor, pointer-events-none so editor still receives focus */}
            {showOverlay && !showDiff && (
              <EmptyStateOverlay
                onLoadExample={(c) => {
                  setCode(c);
                  setOverlayDismissed(true);
                }}
                onDismiss={() => setOverlayDismissed(true)}
              />
            )}
          </div>

          {/* Status Bar */}
          <StatusBar
            lineCount={codeStats.lineCount}
            charCount={codeStats.charCount}
            language={language}
            showDiff={showDiff}
            renderSideBySide={renderSideBySide}
            onToggleSideBySide={() => setRenderSideBySide((prev) => !prev)}
            onAccept={handleAcceptChanges}
            onReject={handleRejectChanges}
          />
        </div>

        {/* Analysis Sidebar */}
        {result?.explanation && (
          <div className="w-[340px] xl:w-[380px] shrink-0 hidden lg:flex flex-col overflow-hidden">
            <AnalysisPanel
              explanation={result.explanation}
              changeCount={result.changeCount}
              severity={result.severity}
              onClose={() => setResult((prev) => prev ? { ...prev, explanation: "" } : null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}