/** The one <html> of the site says English, so the German pages mark their own language for readers that run no scripts. */
export default function GermanLayout({ children }: { children: React.ReactNode }) {
  return <div lang="de" style={{ display: "contents" }}>{children}</div>;
}
