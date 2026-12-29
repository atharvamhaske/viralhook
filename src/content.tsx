import "@fontsource-variable/geist-mono";
import "@fontsource/open-runde/400.css";
import "@fontsource/open-runde/500.css";
import "@fontsource/open-runde/600.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import "./globals.css";

// The pages built by scripts/pages.mjs carry their words in the HTML. This adds the shared navbar and footer around them.
const mount = (id: string, node: React.ReactNode) => {
  const el = document.getElementById(id);
  if (el) createRoot(el).render(<StrictMode>{node}</StrictMode>);
};
mount("nav", <Navbar />);
mount("foot", <Footer />);

const tool = document.getElementById("tool");
if (tool) void import("./tools").then(({ mountTool }) => mountTool(tool));
