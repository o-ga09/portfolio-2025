import { describe, it, expect } from "vitest";
import { generateBlogPostMetadata } from "./metadata";

const post = { title: "記事", description: "説明", tags: ["Go"], date: "2027-01-01" };

describe("generateBlogPostMetadata", () => {
  it("thumbnailがあればOGP画像とXカードに使う", () => {
    const metadata = generateBlogPostMetadata(
      { ...post, thumbnail: "/blog/thumb.webp" },
      "my-post",
    );

    expect(JSON.stringify(metadata.openGraph?.images)).toContain("/blog/thumb.webp");
    expect(JSON.stringify(metadata.twitter?.images)).toContain("/blog/thumb.webp");
  });

  it("thumbnailがなければ自動生成のOGP画像を使う", () => {
    const metadata = generateBlogPostMetadata(post, "my-post");

    expect(JSON.stringify(metadata.openGraph?.images)).toContain("/blog/my-post/opengraph-image");
  });
});
