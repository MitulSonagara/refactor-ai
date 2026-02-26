"use client";

import Editor from "@monaco-editor/react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface CodeEditorProps {
    value: string;
    onChange: (value: string | undefined) => void;
    language?: string;
    readOnly?: boolean;
    placeholder?: string;
}

export function CodeEditor({
    value,
    onChange,
    language = "javascript",
    readOnly = false,
}: Readonly<CodeEditorProps>) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        // Use rAF to avoid hydration issues and ensure theme is resolved
        const id = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(id);
    }, []);

    const editorTheme = resolvedTheme === "dark" ? "vs-dark" : "light";

    if (!mounted) {
        return <Skeleton className="w-full h-full rounded-none" />;
    }

    return (
        <Editor
            height="100%"
            language={language}
            theme={editorTheme}
            value={value}
            onChange={onChange}
            options={{
                minimap: { enabled: false },
                fontSize: 13.5,
                lineHeight: 22,
                padding: { top: 20, bottom: 20 },
                scrollBeyondLastLine: false,
                readOnly,
                wordWrap: "on",
                fontFamily:
                    "var(--font-geist-mono), 'Fira Code', ui-monospace, 'Cascadia Code', Consolas, monospace",
                fontLigatures: true,
                renderLineHighlight: "line",
                smoothScrolling: true,
                cursorBlinking: "smooth",
                cursorSmoothCaretAnimation: "on",
                bracketPairColorization: { enabled: true },
                guides: { bracketPairs: true },
                "semanticHighlighting.enabled": true,
                tabSize: 2,
                insertSpaces: true,
                formatOnPaste: true,
                suggest: {
                    showKeywords: true,
                },
                scrollbar: {
                    verticalScrollbarSize: 8,
                    horizontalScrollbarSize: 8,
                },
            }}
            loading={
                <div className="w-full h-full flex items-center justify-center bg-muted/30 text-muted-foreground text-sm">
                    <div className="flex flex-col items-center gap-2">
                        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin opacity-50" />
                        <span className="opacity-60">Loading editor...</span>
                    </div>
                </div>
            }
        />
    );
}