/** Centred heading of the overview pages. */
export default function PageHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mx-auto mb-12 max-w-2xl text-center">
      <h1 className="mb-4 text-5xl font-black">{title}</h1>
      <p className="text-xl text-muted-foreground">{subtitle}</p>
    </header>
  );
}
