import { afterEach, describe, expect, it, vi } from "vitest";

describe("markdownToHtml", () => {
  afterEach(() => {
    vi.doUnmock("zenn-markdown-html");
    vi.resetModules();
  });

  it("MarkdownをHTMLに変換できる", async () => {
    const { markdownToHtml } = await import("./zenn-markdown");

    expect(markdownToHtml("## 見出し")).toContain("<h2");
  });

  it("default importがモジュールオブジェクトになる環境でも関数として呼び出せる", async () => {
    // vinextの本番ビルドでは、CommonJSのdefault importが `{ default: 関数 }` になる
    vi.doMock("zenn-markdown-html", () => ({
      default: { default: (text: string) => `<p>${text}</p>` },
    }));
    const { markdownToHtml } = await import("./zenn-markdown");

    expect(markdownToHtml("本文")).toBe("<p>本文</p>");
  });
});
