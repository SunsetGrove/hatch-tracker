import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    template: "%s | Hatch Tracker",
    default: "Sign In | Hatch Tracker",
  },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-muted/40 p-6 md:p-10">
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
