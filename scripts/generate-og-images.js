import fs from "node:fs";
import path from "node:path";
import { runnerImport } from "vite";

// OG画像の生成は1枚で1秒以上のCPU時間を使い、WorkersのCPU時間制限を超える。
// そのため、すべてビルド前に public/og/ へ書き出し、静的ファイルとして配信する。
const root = path.join(import.meta.dirname, "..");
const outputDir = path.join(root, "public", "og");

const load = async (file) => {
  const { module } = await runnerImport(path.join(root, file), {
    root,
    configFile: false,
    logLevel: "error",
    resolve: { alias: { "@": root } },
  });
  return module;
};

async function writeImages(kind, items, render) {
  const dir = path.join(outputDir, kind);
  fs.mkdirSync(dir, { recursive: true });
  for (const item of items) {
    const response = render(item);
    fs.writeFileSync(path.join(dir, `${item.id}.png`), Buffer.from(await response.arrayBuffer()));
  }
  console.log(`✅ Generated ${items.length} OG images in ${dir}`);
}

const [{ renderBlogOgImage }, { renderSlideOgImage }, { getAllSlides }] = await Promise.all([
  load("lib/og/blog-og-image.tsx"),
  load("lib/og/slide-og-image.tsx"),
  load("lib/slides-data.ts"),
]);
const posts = JSON.parse(fs.readFileSync(path.join(root, "public", "posts.json"), "utf8"));

fs.rmSync(outputDir, { recursive: true, force: true });
await writeImages("blog", posts, renderBlogOgImage);
await writeImages("slides", await getAllSlides(), renderSlideOgImage);
