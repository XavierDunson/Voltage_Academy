import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/fraunces/500.css";
import "@fontsource/fraunces/700.css";
import "@fontsource/outfit/400.css";
import "@fontsource/outfit/600.css";
import "katex/dist/katex.min.css";
import App from "./App";
import { progressStore } from "./lib/progress";
import "./styles.css";

async function start() {
  await progressStore.ready;
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
