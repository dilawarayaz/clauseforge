import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "ClauseForge — AI Contract Risk Scanner",
  description: "Paste any contract and instantly flag risky clauses, hidden fees, auto-renewals and missing protections in plain English. Free, private, in your browser.",
  keywords: ["contract scanner","contract risk","terms checker","legal clause","freelance contract"],
  openGraph: { title: "ClauseForge — Never sign blind again", description: "Scan any contract for risky clauses in seconds, free and private.", type: "website" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className="bg-[#0a0a14] text-slate-100 antialiased">{children}</body></html>);
}
