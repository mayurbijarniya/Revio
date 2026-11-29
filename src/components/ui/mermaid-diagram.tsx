"use client";

import { useEffect, useRef, useState } from "react";
import mermaid, { type MermaidConfig } from "mermaid";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

interface MermaidDiagramProps {
    chart: string;
    className?: string;
}

// Mermaid settings; the theme follows the app's light/dark mode at render time.
// "strict" escapes HTML in labels, since diagrams include AI- and code-derived text.
const MERMAID_BASE_CONFIG: MermaidConfig = {
    startOnLoad: false,
    securityLevel: "strict",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    flowchart: {
        useMaxWidth: true,
        htmlLabels: true,
        curve: "basis",
    },
    sequence: {
        useMaxWidth: true,
        diagramMarginX: 10,
        diagramMarginY: 10,
    },
};

export function MermaidDiagram({ chart, className }: MermaidDiagramProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [error, setError] = useState<string | null>(null);
    const [isRendering, setIsRendering] = useState(true);
    const { resolvedTheme } = useTheme();

    useEffect(() => {
        const renderDiagram = async () => {
            if (!containerRef.current || !chart) return;

            setIsRendering(true);
            setError(null);

            try {
                mermaid.initialize({
                    ...MERMAID_BASE_CONFIG,
                    theme: resolvedTheme === "dark" ? "dark" : "default",
                });

                // Clear previous content
                containerRef.current.innerHTML = "";

                // Generate unique ID for this diagram
                const id = `mermaid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

                // Render the diagram
                const { svg } = await mermaid.render(id, chart);

                if (containerRef.current) {
                    containerRef.current.innerHTML = svg;
                }
            } catch (err) {
                console.error("Mermaid rendering error:", err);
                setError(err instanceof Error ? err.message : "Failed to render diagram");
            } finally {
                setIsRendering(false);
            }
        };

        renderDiagram();
    }, [chart, resolvedTheme]);

    if (error) {
        return (
            <div className={cn("bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4", className)}>
                <div className="text-xs text-[var(--error-text)] mb-2" role="alert">This diagram could not be rendered. Its source is shown below.</div>
                <pre className="text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre overflow-x-auto">
                    {chart}
                </pre>
            </div>
        );
    }

    return (
        <div className={cn("relative", className)}>
            {isRendering && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <div className="text-sm text-gray-600 dark:text-gray-400" role="status">Rendering diagram…</div>
                </div>
            )}
            <div
                ref={containerRef}
                className={cn(
                    "bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4 overflow-x-auto",
                    "[&_svg]:max-w-full [&_svg]:h-auto",
                    isRendering && "opacity-0 min-h-[120px]"
                )}
            />
        </div>
    );
}
