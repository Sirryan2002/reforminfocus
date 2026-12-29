import "@/styles/globals.css";
import "@/styles/navbar.css";
import "@/styles/article.css";
import "@/styles/buttons.css";
import "@/styles/tiptap.css";
import type { AppProps } from "next/app";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Footer from "@/components/footer";

export default function App({ Component, pageProps, router }: AppProps) {
  const isAdmin = router.pathname.startsWith("/admin");

  return (
    <>
      <Component {...pageProps} />
      {!isAdmin && <Footer />}
      <Analytics />
      <SpeedInsights />
    </>
  );
}
