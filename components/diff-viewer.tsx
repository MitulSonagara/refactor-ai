"use client";

import { DiffEditor } from "@monaco-editor/react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface DiffViewerProps {
    original: string;
    modified: string;
    language?: string;
    renderSideBySide?: boolean;
}

export function DiffViewer({
    original,
    modified,
    language = "javascript",
    renderSideBySide = true,
}: Readonly<DiffViewerProps>) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const id = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(id);
    }, []);

    const editorTheme = resolvedTheme === "dark" ? "vs-dark" : "light";

    if (!mounted) {
        return <Skeleton className="w-full h-full rounded-none" />;
    }

    return (
        <DiffEditor
            height="100%"
            language={language}
            theme={editorTheme}
            original={original}
            modified={modified}
            options={{
                minimap: { enabled: false },
                fontSize: 13.5,
                lineHeight: 22,
                padding: { top: 20, bottom: 20 },
                scrollBeyondLastLine: false,
                renderSideBySide,
                readOnly: true,
                wordWrap: "on",
                fontFamily:
                    "var(--font-geist-mono), 'Fira Code', ui-monospace, 'Cascadia Code', Consolas, monospace",
                fontLigatures: true,
                smoothScrolling: true,
                scrollbar: {
                    verticalScrollbarSize: 8,
                    horizontalScrollbarSize: 8,
                },
            }}
            loading={
                <div className="w-full h-full flex items-center justify-center bg-muted/30 text-muted-foreground text-sm">
                    <div className="flex flex-col items-center gap-2">
                        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin opacity-50" />
                        <span className="opacity-60">Loading diff editor...</span>
                    </div>
                </div>
            }
        />
    );
}