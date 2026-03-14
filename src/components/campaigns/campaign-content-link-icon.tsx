import { getContentLinkIconType } from "@/lib/campaign-utils";
import { Video, FolderOpen, FileText, Link2 } from "lucide-react";

interface ContentLinkIconProps {
  linkType: string;
}

export function ContentLinkIcon({ linkType }: ContentLinkIconProps) {
  const iconType = getContentLinkIconType(linkType);

  switch (iconType) {
    case "video":
      return <Video className="h-4 w-4 text-status-red" />;
    case "folder":
      return <FolderOpen className="h-4 w-4 text-status-amber" />;
    case "document":
      return <FileText className="h-4 w-4 text-status-blue" />;
    default:
      return <Link2 className="h-4 w-4 text-text-muted" />;
  }
}
