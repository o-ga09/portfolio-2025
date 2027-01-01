import zennMarkdownToHtml from "zenn-markdown-html";

type MarkdownToHtml = typeof zennMarkdownToHtml;

// zenn-markdown-htmlはCommonJSのため、ESM（"type": "module"）からdefault importすると
// バンドラーによって関数本体ではなく `{ default: 関数 }` が返る。両方の形を吸収する。
const imported = zennMarkdownToHtml as MarkdownToHtml | { default: MarkdownToHtml };

export const markdownToHtml: MarkdownToHtml =
  typeof imported === "function" ? imported : imported.default;
