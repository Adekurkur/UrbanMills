"use client";

import { Button, Card } from "@/components/ui/primitives";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="page-content"><Card className="placeholder"><h1>Something went wrong</h1><p>Marketing Hub could not load this page.</p><Button onClick={reset}>Try again</Button></Card></div>;
}
