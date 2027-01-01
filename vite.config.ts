import { cloudflare } from "@cloudflare/vite-plugin";
import vinext from "vinext";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    vinext(),
    cloudflare({
      // App RouterのRSC環境をworkerdで動かし、`cloudflare:workers` のバインディングを使えるようにする
      viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
    }),
  ],
});
