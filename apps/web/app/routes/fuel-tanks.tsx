import { useState } from "react";
import { formatLitres } from "@nines/shared";
import { Field, FormError } from "~/components/field";
import { EmptyState, LoadingBlock, PageHeader } from "~/components/page";
import { BlockMeter } from "~/components/pixel-viz";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { NativeSelect } from "~/components/ui/select";
import { ApiError, api } from "~/lib/api";
import type { Product, Tank } from "~/lib/types";
import { useFetch } from "~/lib/use-fetch";

export function meta() {
  return [{ title: "Tanks · Nines" }];
}

export default function FuelTanksPage() {
  const { data, error, loading, reload } = useFetch<{ tanks: Tank[]; products?: Product[] }>("/api/fuel/tanks", {
    fallback: { tanks: [], products: [] },
  });
  const station = useFetch<{ products: Product[] }>("/api/station", { gracefulEmpty: true });
  const products = data?.products ?? station.data?.products ?? [];
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = new FormData(form);
    setPending(true);
    setFormError("");
    try {
      await api("/api/fuel/tanks", {
        method: "POST",
        body: JSON.stringify({
          name: body.get("name"),
          productId: body.get("productId"),
          capacityLitres: body.get("capacityLitres"),
        }),
      });
      form.reset();
      await reload();
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "Could not add the tank.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader title="Tanks" description="Underground or above-ground fuel storage. Book litres update from deliveries, sales, and dips." />
      <Card>
        <CardHeader>
          <CardTitle>Add a tank</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 sm:grid-cols-4" onSubmit={onSubmit}>
            <div className="sm:col-span-4">
              <FormError message={formError} />
            </div>
            <Field label="Name" htmlFor="tank-name">
              <Input id="tank-name" name="name" required placeholder="Tank 1 Diesel" />
            </Field>
            <Field label="Fuel" htmlFor="productId">
              <NativeSelect id="productId" name="productId" required defaultValue="">
                <option value="" disabled>
                  Choose fuel
                </option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Capacity (litres)" htmlFor="capacity">
              <Input id="capacity" name="capacityLitres" inputMode="decimal" placeholder="20000" />
            </Field>
            <div className="self-end">
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : "Add tank"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      {loading ? <LoadingBlock /> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {data && data.tanks.length === 0 ? (
        <EmptyState
          art="drum"
          artPx={7}
          title="No tanks yet"
          description="Add a tank for each fuel storage vessel on site."
        />
      ) : null}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {data?.tanks.map((tank) => {
          const cap = BigInt(tank.capacityCentilitres || "0");
          const book = BigInt(tank.bookCentilitres || "0");
          const pct = cap > 0n ? Math.min(100, Math.round(Number((book * 100n) / cap))) : 0;
          const tone = pct <= 25 ? "neg" : pct <= 45 ? "warn" : "blue";
          return (
            <div key={tank.id} className="nines-panel p-5">
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <div>
                  <p className="font-semibold text-foreground">{tank.name}</p>
                  <p className="text-[12.5px] text-muted-foreground">{tank.productName || tank.productId}</p>
                </div>
                <span className="text-[13px] font-semibold tabular-nums text-foreground">{pct}%</span>
              </div>
              <BlockMeter
                total={20}
                percent={pct}
                tone={tone}
                size="sm"
                label={`Book ${formatLitres(tank.bookCentilitres)} L`}
                valueText={cap > 0n ? `of ${formatLitres(tank.capacityCentilitres)} L` : undefined}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
