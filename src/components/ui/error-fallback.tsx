"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

function getErrorInfo(error: Error): {
  title: string;
  description: string;
} {
  const message = error.message?.toLowerCase() ?? "";

  if (message.includes("network") || message.includes("fetch")) {
    return {
      title: "Connection issue",
      description:
        "We couldn't reach the server. Check your internet connection and try again.",
    };
  }

  if (message.includes("unauthorized") || message.includes("401")) {
    return {
      title: "Session expired",
      description:
        "Your session has expired. Please log in again to continue.",
    };
  }

  if (message.includes("not found") || message.includes("404")) {
    return {
      title: "Not found",
      description:
        "The page or resource you're looking for doesn't exist or has been moved.",
    };
  }

  if (message.includes("timeout")) {
    return {
      title: "Request timed out",
      description:
        "The server took too long to respond. Please try again in a moment.",
    };
  }

  return {
    title: "Something went wrong",
    description:
      "An unexpected error occurred. Please try again or contact support if the problem persists.",
  };
}

export function ErrorFallback({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const { title, description } = getErrorInfo(error);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-5 px-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-status-red/10 border border-status-red/20">
        <AlertTriangle className="h-6 w-6 text-status-red" />
      </div>

      <div className="text-center max-w-sm">
        <h2 className="text-xl font-semibold text-text-primary">{title}</h2>
        <p className="mt-2 text-sm text-text-secondary leading-relaxed">
          {description}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={reset} variant="primary" size="md">
          <RefreshCw className="mr-2 h-4 w-4" />
          Try again
        </Button>
        <Link href="/dashboard">
          <Button variant="outline" size="md">
            <Home className="mr-2 h-4 w-4" />
            Go home
          </Button>
        </Link>
      </div>

      {process.env.NODE_ENV === "development" && error.message && (
        <details className="mt-4 w-full max-w-md rounded-xl border border-border bg-bg-elevated p-3">
          <summary className="cursor-pointer text-xs font-medium text-text-muted">
            Error details
          </summary>
          <pre className="mt-2 overflow-x-auto text-xs text-text-secondary whitespace-pre-wrap">
            {error.message}
            {error.stack && `\n\n${error.stack}`}
          </pre>
        </details>
      )}
    </div>
  );
}
