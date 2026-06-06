import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Malin Store — Customer Display",
};

export default function CustomerDisplayLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
