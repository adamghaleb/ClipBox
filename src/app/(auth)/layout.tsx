import Link from "next/link";
import { ClipBoxLogo } from "@/components/ui/clipbox-logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="hero-gradient flex min-h-screen flex-col items-center justify-center px-4">
      {/* Logo */}
      <Link
        href="/"
        className="mb-8 flex items-center gap-2.5 transition-opacity hover:opacity-80"
      >
        <ClipBoxLogo size={32} />
        <span className="text-xl font-bold text-text-primary">ClipBox</span>
      </Link>

      {/* Auth Card */}
      {children}
    </div>
  );
}
