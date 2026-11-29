"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw, RotateCw, Home } from "lucide-react";
import Link from "next/link";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/app-shell";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Log to error tracking service (e.g., Sentry) in production
    if (process.env.NODE_ENV === "production") {
      // TODO: Send to error tracking service
      // Example: Sentry.captureException(error, { contexts: { react: { componentStack: errorInfo.componentStack } } });
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  /** Full reload, for errors that come back every time the page renders */
  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI - Matches app design system
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 py-8">
          <div className="max-w-lg w-full text-center">
            {/* Icon */}
            <div className="mb-6">
              <div className="mx-auto w-16 h-16 bg-[var(--error-subtle)] rounded-full flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-[var(--error-text)]" aria-hidden="true" />
              </div>
            </div>

            {/* Text */}
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Something went wrong
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              We hit an unexpected error. Your data is safe.
            </p>

            {/* Error details in dev mode */}
            {process.env.NODE_ENV === "development" && this.state.error && (
              <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg text-left overflow-hidden">
                <p className="text-sm font-mono text-red-800 dark:text-red-200 mb-2 font-medium break-words">
                  {this.state.error.message}
                </p>
                {this.state.error.stack && (
                  <pre className="text-xs text-red-600 dark:text-red-400 overflow-x-auto max-h-32 whitespace-pre-wrap break-all">
                    {this.state.error.stack}
                  </pre>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3 justify-center flex-wrap">
              <button type="button" onClick={this.handleReset} className={primaryButtonClass}>
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Try again
              </button>

              <button type="button" onClick={this.handleReload} className={secondaryButtonClass}>
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                Reload page
              </button>

              <Link href="/dashboard" className={secondaryButtonClass}>
                <Home className="w-4 h-4" aria-hidden="true" />
                Go to dashboard
              </Link>
            </div>

            {/* Support message */}
            <p className="text-gray-600 dark:text-gray-400 text-sm mt-8">
              If this keeps happening,{" "}
              <a
                href="https://github.com/mayurbijarniya/Revio/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--primary-text)] underline underline-offset-2"
              >
                report it on GitHub
              </a>
              .
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Lightweight error boundary for smaller components
 * Shows a simple error message instead of full-page error
 */
export class CompactErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("CompactErrorBoundary caught an error:", error, errorInfo);

    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200 mb-1">
                Error loading component
              </h3>
              <p className="text-sm text-red-600 dark:text-red-400 mb-3">
                {this.state.error?.message || "An unexpected error occurred"}
              </p>
              <button
                onClick={this.handleReset}
                className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 underline"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
