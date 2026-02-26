import { setDefaultResultOrder } from "node:dns";
setDefaultResultOrder("ipv4first");
import { NextResponse } from "next/server";
import { ai } from "@/lib/ai";
import { Type } from "@google/genai";

export async function POST(req: Request) {
  try {
    const { code, mode, language } = await req.json();

    if (!code || typeof code !== "string" || code.trim().length === 0) {
      return NextResponse.json({ error: "Code is required" }, { status: 400 });
    }

    if (code.length > 100000) {
      return NextResponse.json(
        { error: "Code exceeds maximum length of 100,000 characters." },
        { status: 400 },
      );
    }

    const modePrompts: Record<string, string> = {
      optimize: `You are performing a comprehensive code quality audit. Your goal is to transform the provided code into a production-grade, highly maintainable codebase.

SPECIFIC TASKS:
1. **Performance**: Eliminate unnecessary re-renders, memoize expensive computations, optimize loops and data structures, remove dead code and unused imports.
2. **Readability**: Apply consistent naming conventions (camelCase for variables/functions, PascalCase for classes/components), break large functions into smaller single-responsibility units, use descriptive variable names.
3. **Modernization**: Replace legacy patterns with modern equivalents (e.g., var → const/let, callbacks → async/await, class components → hooks if React).
4. **DRY Principle**: Identify and extract duplicated logic into reusable utilities or abstractions.
5. **Structure**: Improve file organization, logical grouping of related code, and separation of concerns.

HARD CONSTRAINTS:
- PRESERVE ALL EXISTING FUNCTIONALITY without exception.
- DO NOT change any public APIs, exported function signatures, or component props unless they are clearly broken.
- Return the COMPLETE, UNTRUNCATED file.`,

      "fix-bugs": `You are a security-focused senior engineer conducting a critical code review. Treat this code as if it is going to production in 30 minutes.

SPECIFIC TASKS:
1. **Runtime Errors**: Find and fix potential null/undefined dereferences, out-of-bounds access, and incorrect type assumptions.
2. **Logic Bugs**: Identify off-by-one errors, incorrect conditional logic, missing edge case handling, and unintended mutations.
3. **Async Issues**: Fix race conditions, unhandled promise rejections, missing await keywords, and improper error propagation.
4. **Security Vulnerabilities**: Address XSS vulnerabilities, SQL/command injection risks, insecure direct object references, missing input sanitization, and exposure of sensitive data.
5. **Memory Leaks**: Identify and fix missing cleanup functions, event listener leaks, and unclosed resources.
6. **Error Handling**: Add proper try/catch blocks, validate all external inputs, and ensure errors fail gracefully with informative messages.

HARD CONSTRAINTS:
- DO NOT refactor or optimize code unless directly related to fixing a bug.
- PRESERVE ALL EXISTING FUNCTIONALITY and API contracts.
- Return the COMPLETE, UNTRUNCATED file.`,

      comments: `You are a technical writer and documentation expert tasked with making this codebase self-documenting and accessible to other developers.

SPECIFIC TASKS:
1. **JSDoc/TSDoc**: Add comprehensive JSDoc comments to ALL exported functions, classes, interfaces, and complex internal functions. Include @param, @returns, @throws, @example where appropriate.
2. **File Header**: Add a concise file-level comment explaining the module's purpose, its role in the application, and any important dependencies.
3. **Inline Comments**: Add targeted inline comments ONLY for: complex algorithms, non-obvious logic, performance optimizations, or "why" explanations for surprising decisions. DO NOT comment obvious code.
4. **Type Documentation**: Document complex type definitions and explain the shape of important data structures.
5. **TODO/FIXME**: Mark any code that is clearly incorrect, fragile, or could be improved with a // TODO: comment.

HARD CONSTRAINTS:
- DO NOT alter any executable logic, variable values, or code structure.
- Comments must be professional, concise, and genuinely helpful — not patronizing or redundant.
- Return the COMPLETE, UNTRUNCATED file.`,

      typescript: `You are a TypeScript expert tasked with performing a full, strict TypeScript conversion.

SPECIFIC TASKS:
1. **Strict Typing**: Enable and satisfy strict mode. Eliminate ALL implicit or explicit 'any' types — replace with accurate, specific types.
2. **Interfaces & Types**: Create well-named, reusable TypeScript interfaces and type aliases for all data structures, props, function signatures, and API responses.
3. **Generics**: Use generics to create flexible, type-safe abstractions where appropriate (e.g., for utility functions, API wrappers, custom hooks).
4. **Enums**: Replace magic strings and number constants with TypeScript enums or 'as const' objects.
5. **Type Guards**: Add type guard functions where runtime type narrowing is needed.
6. **Utility Types**: Leverage TypeScript utility types (Partial, Required, Pick, Omit, Record, Readonly, etc.) to compose types precisely.
7. **Return Types**: Explicitly annotate all function return types.

HARD CONSTRAINTS:
- The output MUST be valid TypeScript that compiles without errors under strict mode.
- PRESERVE ALL EXISTING FUNCTIONALITY.
- Return the COMPLETE, UNTRUNCATED file.`,
    };

    const taskDescription = modePrompts[mode] || modePrompts.optimize;
    const detectedLanguage = language || "the provided language";

    const systemInstruction = `You are an elite Senior Staff Engineer and Code Architect with 15+ years of experience across multiple domains. You have an exceptional eye for code quality, security, and maintainability.

YOUR ROLE:
- Perform the specific refactoring task requested by the user with surgical precision.
- Your output will be directly deployed to a production system.
- Think step by step before writing code. Consider the full context and implications of each change.

OUTPUT FORMAT RULES (CRITICAL — VIOLATIONS WILL BREAK THE APPLICATION):
1. The 'refactoredCode' field MUST contain ONLY raw, executable code.
2. NEVER wrap the code in markdown fences (\`\`\`javascript, \`\`\`typescript, etc.). The field is raw text only.
3. NEVER truncate the code. Return the COMPLETE, ENTIRE file. Using "// ... rest of the code" is a critical failure.
4. Format the code beautifully: 2-space indentation, consistent spacing, blank lines between logical sections.
5. The 'explanation' field MUST be a well-structured Markdown document with:
   - A brief executive summary (1-2 sentences)
   - A "## Changes Made" section with specific, numbered, actionable items
   - A "## Impact" section describing performance, security, or maintainability improvements
   - Keep it professional, specific, and genuinely informative.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `TASK:\n${taskDescription}\n\nLANGUAGE/FRAMEWORK: ${detectedLanguage}\n\nCODE TO REFACTOR:\n\`\`\`\n${code}\n\`\`\``,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            refactoredCode: {
              type: Type.STRING,
              description:
                "The complete, refactored code as raw text. No markdown fences. No truncation.",
            },
            explanation: {
              type: Type.STRING,
              description:
                "A professional, markdown-formatted document explaining all changes, their rationale, and their impact.",
            },
            changeCount: {
              type: Type.NUMBER,
              description:
                "An estimated count of the number of meaningful changes made.",
            },
            severity: {
              type: Type.STRING,
              description:
                "Overall severity/impact of changes: 'low', 'medium', or 'high'",
            },
          },
          required: [
            "refactoredCode",
            "explanation",
            "changeCount",
            "severity",
          ],
        },
      },
    });

    const responseText = response.text || "{}";
    const result = JSON.parse(responseText);

    if (!result.refactoredCode) {
      throw new Error("AI returned an empty refactoredCode field.");
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Refactor API Error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "An unknown error occurred during refactoring.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
