"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  RefreshCw,
  Home,
  WifiOff,
  Lock,
  ShieldOff,
  Search,
  ServerCrash,
  Clock,
} from "lucide-react";

type ErrorInfo = {
  title: string;
  description: string;
  icon: React.ElementType;
  retryable: boolean;
};

function getHttpStatusMessage(status: number): ErrorInfo | null {
  switch (status) {
    case 401:
      return {
        title: "Session expired",
        description:
          "Your session has expired. Please log in again to continue.",
        icon: Lock,
        retryable: false,
      };
    case 403:
      return {
        title: "Access denied",
        description:
          "You don't have permission to access this resource. Contact support if you believe this is an error.",
        icon: ShieldOff,
        retryable: false,
      };
    case 404:
      return {
        title: "Not found",
        description:
          "The page or resource you're looking for doesn't exist or has been moved.",
        icon: Search,
        retryable: false,
      };
    case 408:
    case 504:
      return {
        title: "Request timed out",
        description:
          "The server took too long to respond. Please try again in a moment.",
        icon: Clock,
        retryable: true,
      };
    case 429:
      return {
        title: "Too many requests",
        description:
          "You've made too many requests. Please wait a moment and try again.",
        icon: Clock,
        retryable: true,
      };
    case 500:
      return {
        title: "Server error",
        description:
          "Something went wrong on our end. Our team has been notified. Please try again.",
        icon: ServerCrash,
        retryable: true,
      };
    case 502:
    case 503:
      return {
        title: "Service unavailable",
        description:
          "Our servers are temporarily down for maintenance. Please try again in a few minutes.",
        icon: ServerCrash,
        retryable: true,
      };
    default:
      return null;
  }
}

function getErrorInfo(error: Error): ErrorInfo {
  const message = error.message?.toLowerCase() ?? "";

  // Try to extract HTTP status code from the error message
  const statusMatch = message.match(/\b(4\d{2}|5\d{2})\b/);
  if (statusMatch) {
    const statusInfo = getHttpStatusMessage(parseInt(statusMatch[1], 10));
    if (statusInfo) return statusInfo;
  }

  if (
    message.includes("network") ||
    message.includes("fetch") ||
    message.includes("failed to fetch") ||
    message.includes("networkerror")
  ) {
    return {
      title: "Connection issue",
      description:
        "We couldn't reach the server. Check your internet connection and try again.",
      icon: WifiOff,
      retryable: true,
    };
  }

  if (message.includes("unauthorized") || message.includes("401")) {
    return {
      title: "Session expired",
      description: "Your session has expired. Please log in again to continue.",
      icon: Lock,
      retryable: false,
    };
  }

  if (message.includes("forbidden") || message.includes("403")) {
    return {
      title: "Access denied",
      description:
        "You don't have permission to access this resource. Contact support if you believe this is an error.",
      icon: ShieldOff,
      retryable: false,
    };
  }

  if (message.includes("not found") || message.includes("404")) {
    return {
      title: "Not found",
      description:
        "The page or resource you're looking for doesn't exist or has been moved.",
      icon: Search,
      retryable: false,
    };
  }

  if (message.includes("timeout")) {
    return {
      title: "Request timed out",
      description:
        "The server took too long to respond. Please try again in a moment.",
      icon: Clock,
      retryable: true,
    };
  }

  return {
    title: "Something went wrong",
    description:
      "An unexpected error occurred. Please try again or contact support if the problem persists.",
    icon: AlertTriangle,
    retryable: true,
  };
}

export function ErrorFallback({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const {
    title,
    description,
    icon: ErrorIcon,
    retryable,
  } = getErrorInfo(error);
  const [retrying, setRetrying] = useState(false);

  function handleRetry() {
    setRetrying(true);
    // Small delay so the user sees the spinner
    setTimeout(() => {
      reset();
      setRetrying(false);
    }, 500);
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-5 px-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-status-red/10 border border-status-red/20">
        <ErrorIcon className="h-6 w-6 text-status-red" />
      </div>

      <div className="text-center max-w-sm">
        <h2 className="text-xl font-semibold text-text-primary">{title}</h2>
        <p className="mt-2 text-sm text-text-secondary leading-relaxed">
          {description}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {retryable && (
          <Button
            onClick={handleRetry}
            variant="primary"
            size="md"
            disabled={retrying}
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${retrying ? "animate-spin" : ""}`}
            />
            {retrying ? "Retrying..." : "Try again"}
          </Button>
        )}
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
