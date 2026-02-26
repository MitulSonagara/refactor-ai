"use client";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Wand2, Bug, FileText, Code2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export type RefactoringMode =
    | "optimize"
    | "fix-bugs"
    | "comments"
    | "typescript";

interface ModeConfig {
    label: string;
    description: string;
    icon: React.ReactNode;
    badge?: string;
    badgeVariant?: "default" | "secondary" | "destructive" | "outline";
}

const MODE_CONFIG: Record<RefactoringMode, ModeConfig> = {
    optimize: {
        label: "Clean & Optimize",
        description: "Improve readability, performance & structure",
        icon: <Wand2 className="w-4 h-4 text-blue-500" />,
    },
    "fix-bugs": {
        label: "Fix Bugs & Security",
        description: "Find vulnerabilities and runtime errors",
        icon: <Bug className="w-4 h-4 text-red-500" />,
        badge: "Security",
        badgeVariant: "destructive",
    },
    comments: {
        label: "Add Documentation",
        description: "JSDoc, inline comments & explanations",
        icon: <FileText className="w-4 h-4 text-emerald-500" />,
    },
    typescript: {
        label: "Convert to TypeScript",
        description: "Strict types, interfaces & generics",
        icon: <Code2 className="w-4 h-4 text-yellow-500" />,
        badge: "TS",
        badgeVariant: "secondary",
    },
};

export const LANGUAGE_OPTIONS = [
    { value: "javascript", label: "JavaScript" },
    { value: "typescript", label: "TypeScript" },
    { value: "python", label: "Python" },
    { value: "java", label: "Java" },
    { value: "go", label: "Go" },
    { value: "rust", label: "Rust" },
    { value: "cpp", label: "C++" },
    { value: "csharp", label: "C#" },
    { value: "php", label: "PHP" },
    { value: "ruby", label: "Ruby" },
];

interface ActionBarProps {
    mode: RefactoringMode;
    setMode: (mode: RefactoringMode) => void;
    language: string;
    setLanguage: (lang: string) => void;
    onRefactor: () => void;
    isLoading: boolean;
}

export function ActionBar({
    mode,
    setMode,
    language,
    setLanguage,
    onRefactor,
    isLoading,
}: ActionBarProps) {
    const currentMode = MODE_CONFIG[mode];

    return (
        <div className="flex flex-col sm:flex-row items-center gap-3 px-4 md:px-6 py-3 border-b border-border/60 bg-card/50">
            {/* Mode Selector */}
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <span className="text-xs font-medium text-muted-foreground whitespace-nowrap hidden md:block">
                    Mode
                </span>
                <Select
                    value={mode}
                    onValueChange={(value) => setMode(value as RefactoringMode)}
                >
                    <SelectTrigger className="w-full sm:w-[220px] h-9 text-sm">
                        <SelectValue>
                            <div className="flex items-center gap-2">
                                {currentMode.icon}
                                <span>{currentMode.label}</span>
                                {currentMode.badge && (
                                    <Badge
                                        variant={currentMode.badgeVariant || "secondary"}
                                        className="text-[10px] h-4 px-1"
                                    >
                                        {currentMode.badge}
                                    </Badge>
                                )}
                            </div>
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {(Object.keys(MODE_CONFIG) as RefactoringMode[]).map((key) => {
                            const cfg = MODE_CONFIG[key];
                            return (
                                <SelectItem key={key} value={key}>
                                    <div className="flex items-start gap-2 py-0.5">
                                        <div className="mt-0.5">{cfg.icon}</div>
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-1.5">
                                                <span className="font-medium text-sm">{cfg.label}</span>
                                                {cfg.badge && (
                                                    <Badge
                                                        variant={cfg.badgeVariant || "secondary"}
                                                        className="text-[10px] h-4 px-1"
                                                    >
                                                        {cfg.badge}
                                                    </Badge>
                                                )}
                                            </div>
                                            <span className="text-[11px] text-muted-foreground">
                                                {cfg.description}
                                            </span>
                                        </div>
                                    </div>
                                </SelectItem>
                            );
                        })}
                    </SelectContent>
                </Select>
            </div>

            <Separator orientation="vertical" className="h-6 hidden sm:block" />

            {/* Language Selector */}
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <span className="text-xs font-medium text-muted-foreground whitespace-nowrap hidden md:block">
                    Language
                </span>
                <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger className="w-full sm:w-[160px] h-9 text-sm">
                        <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                        {LANGUAGE_OPTIONS.map((lang) => (
                            <SelectItem key={lang.value} value={lang.value}>
                                {lang.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Spacer */}
            <div className="flex-1 hidden sm:block" />

            {/* Refactor Button */}
            <Button
                onClick={onRefactor}
                disabled={isLoading}
                className={cn(
                    "w-full sm:w-auto h-9 px-5 font-semibold text-sm transition-all",
                    isLoading && "cursor-not-allowed"
                )}
            >
                {isLoading ? (
                    <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Analyzing...
                    </>
                ) : (
                    <>
                        <Wand2 className="w-4 h-4 mr-2" />
                        Refactor Code
                    </>
                )}
            </Button>
        </div>
    );
}