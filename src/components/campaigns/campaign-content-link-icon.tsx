import { Video, FolderOpen, FileText, Link2 } from "lucide-react";

export function ContentLinkIcon({ linkType }: { linkType: string }) {
  const lower = linkType.toLowerCase();
  if (lower.includes("youtube") || lower.includes("video"))
    return <Video className="h-4 w-4 text-status-red" />;
  if (lower.includes("drive") || lower.includes("folder"))
    return <FolderOpen className="h-4 w-4 text-status-amber" />;
  if (lower.includes("doc") || lower.includes("text"))
    return <FileText className="h-4 w-4 text-status-blue" />;
  return <Link2 className="h-4 w-4 text-text-muted" />;
}
