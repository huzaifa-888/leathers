export default function Prose({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <article className="wrap py-12">
      <div className="max-w-3xl">
        <h1 className="font-display text-4xl sm:text-5xl">{title}</h1>
        {intro && <p className="mt-4 text-lg opacity-90">{intro}</p>}
        <div className="prose-page mt-8">{children}</div>
      </div>
    </article>
  );
}
