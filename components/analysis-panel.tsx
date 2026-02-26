"use client";

import ReactMarkdown from "react-markdown";
import { X, Sparkles, TrendingUp, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AnalysisPanelProps {
    explanation: string;
    changeCount?: number;
    severity?: "low" | "medium" | "high";
    onClose?: () => void;
}

const SEVERITY_CONFIG = {
    low: {
        label: "Minor Changes",
        icon: <TrendingUp className="w-3 h-3" />,
        className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    },
    medium: {
        label: "Moderate Changes",
        icon: <Sparkles className="w-3 h-3" />,
        className: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    },
    high: {
        label: "Significant Changes",
        icon: <AlertTriangle className="w-3 h-3" />,
        className: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    },
};

export function AnalysisPanel({
    explanation,
    changeCount,
    severity,
    onClose,
}: Readonly<AnalysisPanelProps>) {
    if (!explanation) return null;

    const severityConfig = severity ? SEVERITY_CONFIG[severity] : null;

    return (
        /*
         * Key fix: `overflow-hidden` on the root + `min-h-0` on the scroll
         * container. Without `min-h-0`, flex children ignore their parent's
         * constrained height and expand infinitely, so scroll never triggers.
         */
        <div className="h-full flex flex-col bg-sidebar border-l overflow-hidden">
            {/* Panel Header — fixed height, never shrinks */}
            <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center">
                        <Sparkles className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <span className="text-sm font-semibold">Analysis</span>
                </div>
                <div className="flex items-center gap-2">
                    {changeCount !== undefined && (
                        <Badge variant="secondary" className="text-xs font-mono h-5 px-2">
                            {changeCount} change{changeCount === 1 ? "" : "s"}
                        </Badge>
                    )}
                    {severityConfig && (
                        <Badge
                            variant="outline"
                            className={cn("text-xs h-5 px-2 gap-1 border", severityConfig.className)}
                        >
                            {severityConfig.icon}
                            {severityConfig.label}
                        </Badge>
                    )}
                    {onClose && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 shrink-0"
                            onClick={onClose}
                            aria-label="Close analysis panel"
                        >
                            <X className="w-3.5 h-3.5" />
                        </Button>
                    )}
                </div>
            </div>

            {/* Scrollable content — min-h-0 is critical: tells flexbox this CAN shrink */}
            <div className="flex-1 min-h-0 overflow-y-auto">
                <div className="p-4">
                    <div
                        className={cn(
                            "prose prose-sm dark:prose-invert max-w-none",
                            "prose-headings:font-semibold prose-headings:tracking-tight",
                            "prose-h2:text-sm prose-h2:mt-5 prose-h2:mb-2",
                            "prose-h3:text-xs prose-h3:mt-4 prose-h3:mb-1.5",
                            "prose-p:text-xs prose-p:leading-relaxed prose-p:text-muted-foreground",
                            "prose-li:text-xs prose-li:text-muted-foreground prose-li:leading-relaxed",
                            "prose-code:text-xs prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded",
                            "prose-strong:text-foreground prose-strong:font-semibold",
                            "prose-a:text-primary",
                            "prose-ul:my-2 prose-ol:my-2",
                            "[&>*:first-child]:mt-0"
                        )}
                    >
                        <ReactMarkdown>{explanation}</ReactMarkdown>
                    </div>
                </div>
            </div>
        </div>
    );
}