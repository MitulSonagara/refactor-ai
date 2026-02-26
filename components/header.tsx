"use client";

import { Moon, Sun, Download, Github, Zap } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSyncExternalStore } from "react";
import Link from "next/link";

interface HeaderProps {
    onExport?: () => void;
    hasCode?: boolean;
}

/**
 * useSyncExternalStore is the React 19-safe way to detect client-side mounting
 * without triggering the "setState in effect" warning.
 *
 * - Server/hydration snapshot → false  (renders nothing, avoids mismatch)
 * - Client snapshot           → true   (renders theme toggle after hydration)
 *
 * No useEffect, no useState, no cascading renders.
 */
function useIsMounted() {
    return useSyncExternalStore(
        () => () => { }, // subscribe: no-op, value never changes after mount
        () => true,     // getSnapshot (client): always mounted on the client
        () => false,    // getServerSnapshot: not mounted during SSR / hydration
    );
}

export function Header({ onExport, hasCode = false }: Readonly<HeaderProps>) {
    const { theme, setTheme } = useTheme();
    const isMounted = useIsMounted();

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl supports-backdrop-filter:bg-background/60">
            <div className="flex h-14 items-center justify-between px-4 md:px-6">
                {/* Brand */}
                <div className="flex items-center gap-3">
                    <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-primary-foreground font-black text-sm shadow-sm">
                        <Zap className="w-4 h-4" />
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-base tracking-tight">RefactorAI</span>
                        <Badge
                            variant="secondary"
                            className="text-[10px] font-semibold px-1.5 py-0 h-4 hidden sm:flex"
                        >
                            BETA
                        </Badge>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="hidden sm:flex gap-2 text-muted-foreground hover:text-foreground h-8 px-3"
                        asChild
                    >
                        <Link href="https://github.com" target="_blank" rel="noopener noreferrer">
                            <Github className="w-4 h-4" />
                            <span className="text-xs font-medium">GitHub</span>
                        </Link>
                    </Button>

                    {hasCode && onExport && (
                        <Button
                            variant="outline"
                            size="sm"
                            className="hidden sm:flex gap-2 h-8 px-3"
                            onClick={onExport}
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span className="text-xs font-medium">Export</span>
                        </Button>
                    )}

                    {/* Rendered only on the client — avoids theme hydration mismatch */}
                    {isMounted && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                            aria-label="Toggle theme"
                        >
                            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                        </Button>
                    )}
                </div>
            </div>
        </header>
    );
}