"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { SocialPlatform } from "@/types";

export interface VerifyPlatformModalProps {
  unverifiedPlatforms: SocialPlatform[];
  onVerify: (platform: SocialPlatform, url: string) => void;
  onClose: () => void;
}

export function VerifyPlatformModal({
  unverifiedPlatforms,
  onVerify,
  onClose,
}: VerifyPlatformModalProps) {
  const [platform, setPlatform] = useState<SocialPlatform>(
    unverifiedPlatforms[0] ?? "TIKTOK",
  );
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  function handleVerify() {
    setError("");
    if (!url.trim()) {
      setError("Please enter your profile URL");
      return;
    }
    try {
      new URL(url);
    } catch {
      setError("Please enter a valid URL");
      return;
    }
    onVerify(platform, url.trim());
  }

  function handleClose() {
    setUrl("");
    setError("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <Card className="w-full max-w-md mx-4 p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4">
          Verify Platform
        </h2>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="verify-platform"
              className="mb-1.5 block text-sm font-medium text-text-secondary"
            >
              Platform
            </label>
            <select
              id="verify-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as SocialPlatform)}
              className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none transition-colors appearance-none"
            >
              {unverifiedPlatforms.map((p) => (
                <option key={p} value={p}>
                  {p.charAt(0) + p.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="verify-url"
              className="mb-1.5 block text-sm font-medium text-text-secondary"
            >
              Profile URL
            </label>
            <input
              id="verify-url"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError("");
              }}
              placeholder="https://tiktok.com/@your_handle"
              className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
            />
            {error && <p className="mt-1.5 text-xs text-status-red">{error}</p>}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button
              variant="primary"
              size="lg"
              className="flex-1"
              onClick={handleVerify}
            >
              Verify
            </Button>
            <Button variant="outline" size="lg" onClick={handleClose}>
              Cancel
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
