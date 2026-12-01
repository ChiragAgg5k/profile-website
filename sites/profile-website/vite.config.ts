import { defineConfig, type Plugin } from "vite";
import { fileURLToPath, URL } from "node:url";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";
import remarkGfm from "remark-gfm";
import { agentMarkdownPlugin } from "./vite-plugins/agent-markdown";
import { rehypeImageDimensions } from "./vite-plugins/image-dimensions";
import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";

// Prerender fetches pages from a server in this same process. While a heavy
// page renders, the event loop stalls past Node 22's 250 ms dual-stack connect
// timeout, so the next fetch gives up on ::1 and fails on 127.0.0.1.
setDefaultAutoSelectFamilyAttemptTimeout(5000);

const assetPathPattern =
  /\/[^/?]+\.(?:avif|css|gif|ico|jpe?g|js|json|map|pdf|png|svg|txt|webmanifest|webp|xml)$/i;

export default defineConfig({
  build: {
    chunkSizeWarningLimit: 700,
  },
  resolve: {
    tsconfigPaths: true,
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  plugins: [
    agentMarkdownPlugin(),
    // Vite 8 already forwards console output; two bridges create a log loop.
    devtools({ consolePiping: { enabled: false } }),
    (() => {
      const plugin = mdx({
        providerImportSource: "@mdx-js/react",
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeImageDimensions],
      }) as unknown as Plugin;

      plugin.enforce = "pre";
      return plugin;
    })(),
    tanstackStart({
      prerender: {
        enabled: true,
        autoSubfolderIndex: true,
        crawlLinks: true,
        failOnError: true,
        filter: (page) => !assetPathPattern.test(page.path),
      },
    }),
    react(),
  ],
});
