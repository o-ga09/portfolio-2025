// page.tsx はクライアントコンポーネントで generateStaticParams を持てないため、
// ビルド時に生成する年をここで指定する。
export function generateStaticParams() {
  return [{ year: "2025" }];
}

export default function RecapLayout({ children }: { children: React.ReactNode }) {
  return children;
}
