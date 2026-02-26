"use client";

import { Check, X, Columns, AlignLeft, FileCode2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBarProps {
    lineCount: number;
    charCount: number;
    language: string;
    // Diff mode props
    showDiff?: boolean;
    renderSideBySide?: boolean;
    onToggleSideBySide?: () => void;
    onAccept?: () => void;
    onReject?: () => void;
}

function formatCount(n: number): string {
    return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

export function StatusBar({
    lineCount,
    charCount,
    language,
    showDiff = false,
    renderSideBySide = true,
    onToggleSideBySide,
    onAccept,
    onReject,
}: StatusBarProps) {
    return (
        <div className="flex items-center justify-between px-4 py-1.5 border-t bg-muted/30 text-[11px] text-muted-foreground shrink-0">
            {/* Left: file stats */}
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                    <FileCode2 className="w-3 h-3" />
                    <span className="capitalize font-medium">{language}</span>
                </div>
                <Separator orientation="vertical" className="h-3" />
                <span>{formatCount(lineCount)} lines</span>
                <Separator orientation="vertical" className="h-3" />
                <span>{formatCount(charCount)} chars</span>
            </div>

            {/* Right: diff controls */}
            {showDiff && (
                <div className="flex items-center gap-2">
                    <Badge
                        variant="outline"
                        className="text-[10px] h-5 px-2 font-medium text-amber-600 border-amber-500/30 bg-amber-500/10"
                    >
                        Review Mode
                    </Badge>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-[11px] gap-1.5"
                        onClick={onToggleSideBySide}
                    >
                        {renderSideBySide ? (
                            <AlignLeft className="w-3 h-3" />
                        ) : (
                            <Columns className="w-3 h-3" />
                        )}
                        {renderSideBySide ? "Inline" : "Split"}
                    </Button>

                    <Separator orientation="vertical" className="h-3" />

                    <Button
                        variant="ghost"
                        size="sm"
                        className={cn(
                            "h-6 px-2 text-[11px] gap-1.5 text-emerald-600 hover:text-emerald-600 hover:bg-emerald-500/10"
                        )}
                        onClick={onAccept}
                    >
                        <Check className="w-3 h-3" />
                        Accept
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-[11px] gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={onReject}
                    >
                        <X className="w-3 h-3" />
                        Reject
                    </Button>
                </div>
            )}
        </div>
    );
}