import { Link } from "react-router";
import { PixelArt } from "~/components/pixel-art";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "404 · Nines" }];
}

export default function NotFound() {
  return (
    <div className="nines-panel mx-auto my-8 flex max-w-xl flex-col items-center px-6 py-14 text-center">
      <PixelArt kind="cat" px={10} className="mb-4" />
      <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
        404 · nothing at this pump
      </h1>
      <p className="mt-2 max-w-sm text-[13.5px] text-muted-foreground">
        The station cat looked everywhere. This page moved or never existed.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link to="/">Back to Today</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/sales">Open Sales</Link>
        </Button>
      </div>
    </div>
  );
}
