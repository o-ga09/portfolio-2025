import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 全UAでtitle・OGPを<head>に出力する。ストリーミングされたメタデータは<body>側に入り、
  // そのHTMLがキャッシュされるとSNSのクローラーにも返ってしまうため無効にする。
  htmlLimitedBots: /.*/,
};

export default nextConfig;
