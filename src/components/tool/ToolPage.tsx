import type { ReactNode } from 'react';

/** Column that holds one tool from upload to download. */
export default function ToolPage({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-10">{children}</div>;
}
