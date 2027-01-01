import { cloudflare } from "@cloudflare/vite-plugin";
import { staticAssetsAdapter } from "@vinext/cloudflare/cache/static-assets-adapter";
import vinext from "vinext";
import { defineConfig } from "vite";
import { unstable_readConfig } from "wrangler";

export default defineConfig(({ command }) => {
  // プリレンダーはビルド時にNode.js上で動き、wrangler.jsonc の `vars` が反映されない。
  // 渡さないと canonical と OGP のURLが localhost:3000 のまま生成される。
  if (command === "build") {
    const { vars } = unstable_readConfig({ config: "wrangler.jsonc" });
    process.env.NEXT_PUBLIC_FRONT_URL ??= String(vars.NEXT_PUBLIC_FRONT_URL);
  }

  return {
    plugins: [
      vinext({
        prerender: true,
        cache: { cdn: staticAssetsAdapter() },
      }),
      cloudflare({
        // App RouterのRSC環境をworkerdで動かし、`cloudflare:workers` のバインディングを使えるようにする
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
      }),
    ],
  };
});
