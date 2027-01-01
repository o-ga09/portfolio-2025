import { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getPostById, getAllPosts } from "@/lib/blog-data";
import { generateBlogPostMetadata } from "@/lib/metadata";
import Header from "@/components/section/header";
import Footer from "@/components/section/footer";
import BlogToc from "@/components/section/blog-toc";
import BlogShare from "@/components/section/blog-share";
import Link from "next/link";
import { GithubIcon } from "@/components/icons/social-icons";
import { markdownToHtml } from "@/lib/zenn-markdown";
import { buildLinkCardMap, renderLinkCard } from "@/lib/link-card";
import { renderSocialEmbed } from "@/lib/social-embed";
import { extractGithubAlerts, renderGithubAlerts } from "@/lib/github-alert";
import { extractHeadings } from "@/lib/toc";

const GITHUB_REPO_URL = "https://github.com/o-ga09/portfolio-2025";
const APP_URL = process.env.NEXT_PUBLIC_FRONT_URL || "http://localhost:3000";

// ブログ記事の修正を提案するGitHub Issue作成URLを生成する
function buildEditProposalUrl(post: { title: string; date: string }, id: string): string {
  const blogUrl = `${APP_URL}/blog/${id}`;
  const title = `記事「${post.title}」の修正提案`;
  const body = [`対象記事: ${blogUrl}`, `投稿日: ${post.date}`, "", "## 修正内容", ""].join("\n");

  const params = new URLSearchParams({ title, body });
  return `${GITHUB_REPO_URL}/issues/new?${params.toString()}`;
}

// 静的パスを生成
export async function generateStaticParams() {
  const posts = await getAllPosts();

  return posts
    .filter((post) => post.type === "blog")
    .map((post) => ({
      id: post.id,
    }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await getPostById(id);

  if (!post) {
    return {
      title: "記事が見つかりません",
    };
  }

  return generateBlogPostMetadata(post, id);
}

export default async function BlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPostById(id);

  if (!post) {
    notFound();
  }

  // Zennマークダウンを使用してHTML変換
  // 単独行のURLはリンクカード化するため、事前にOGP情報を取得しておく
  const linkCardMap = post.content ? await buildLinkCardMap(post.content) : new Map();
  const markdownOptions = {
    customEmbed: {
      // 単独行のURLは、X/Instagram/TikTok/YouTube Shortsであれば埋め込みプレイヤーに、
      // それ以外はOGP情報を使ったリンクカードに変換する
      card: (url: string) =>
        renderSocialEmbed(url) ?? renderLinkCard(url, linkCardMap.get(url) ?? null),
      // X(Twitter)の投稿URLはzenn-markdown-html側でtweet埋め込み用に判定されるため、
      // 通常のcardではなくtweetのカスタム埋め込みとして処理する
      tweet: (url: string) =>
        renderSocialEmbed(url) ??
        `<a href="${url}" rel="noreferrer noopener nofollow" target="_blank">${url}</a>`,
    },
  };
  let contentHtml = "<p>この記事にはコンテンツがありません。</p>";
  if (post.content) {
    // GitHubのNote記法(`> [!NOTE]`等)はzenn-markdown-htmlが解釈できないため、
    // 該当ブロッククォートをプレースホルダーに退避してから変換し、変換後のHTMLに
    // alert表示用のマークアップを差し戻す。
    const { markdown, alerts } = extractGithubAlerts(post.content);
    contentHtml = markdownToHtml(markdown, markdownOptions);
    if (alerts.size > 0) {
      contentHtml = renderGithubAlerts(contentHtml, alerts, (body) =>
        markdownToHtml(body, markdownOptions),
      );
    }
  }
  const headings = extractHeadings(contentHtml);
  const postUrl = `${APP_URL}/blog/${id}`;
  // X投稿の埋め込み(customEmbed.tweetが生成するblockquote)が含まれる場合のみ、
  // X公式の埋め込みスクリプトを読み込んでツイート表示に変換する
  const hasTweetEmbed = contentHtml.includes('class="twitter-tweet"');

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <Header />
      <div className="grow container max-w-5xl mx-auto px-4 py-8">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-12">
          <article className="max-w-3xl">
            <div className="mb-8">
              {/* ブログ画像部分 - viewTransitionで対応するためのイメージ要素 */}
              <div
                className="h-64 relative mb-8 rounded-xl overflow-hidden shadow-lg transform-gpu"
                style={{ viewTransitionName: `blog-image-${id}` }}
              >
                {post.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- 任意のURLを許容するためnext/imageのドメイン許可設定を回避する
                  <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-linear-to-br from-blue-500 to-indigo-600" />
                )}
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/tags/${tag.toLowerCase()}`}
                    className="bg-secondary/50 text-secondary-foreground hover:bg-secondary text-xs px-2 py-1 rounded-sm transition-colors"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
              <h1
                className="text-4xl font-bold mb-4 border-b border-border pb-4 text-gray-900 dark:text-white"
                style={{ viewTransitionName: `blog-title-${id}` }}
              >
                {post.title}
              </h1>
              <time dateTime={post.date} className="text-muted-foreground">
                {post.date}
              </time>
            </div>

            <div className="znc" dangerouslySetInnerHTML={{ __html: contentHtml }} />

            <div className="mt-12 pt-8 border-t border-border mb-8 flex flex-wrap gap-4">
              <Button asChild>
                <Link href="/blog">← ブログ一覧に戻る</Link>
              </Button>
              <Button asChild variant="outline">
                <a href={buildEditProposalUrl(post, id)} target="_blank" rel="noopener noreferrer">
                  <GithubIcon className="w-4 h-4" />
                  GitHubで修正を提案
                </a>
              </Button>
            </div>
          </article>

          <aside className="hidden lg:block">
            <div className="lg:sticky lg:top-8 space-y-6">
              <BlogShare url={postUrl} title={post.title} />
              <BlogToc items={headings} />
            </div>
          </aside>
        </div>
      </div>
      <Footer />
      {hasTweetEmbed && (
        <Script src="https://platform.twitter.com/widgets.js" strategy="lazyOnload" />
      )}
    </main>
  );
}
