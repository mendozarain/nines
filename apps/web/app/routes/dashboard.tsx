import { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router";
import { Calendar, Clock, Download, Plus } from "lucide-react";
import { describeOverShort, formatCentavos, formatDate, formatLitres } from "@nines/shared";
import { PixelArt } from "~/components/pixel-art";
import {
  BlockMeter,
  DottedTrendChart,
  EndOfList,
  PixelBarChart,
  SegmentedControl,
  SeriesSquare,
  StatTile,
  type MeterTone,
  type PixelBarItem,
} from "~/components/pixel-viz";
import { EmptyState, LoadingBlock } from "~/components/page";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { api } from "~/lib/api";
import type { CustomerDetail, CustomerSummary, Dashboard, MonthlyReport, Tank } from "~/lib/types";
import { useFetch } from "~/lib/use-fetch";
import { cn } from "~/lib/utils";
import type { AppShellContext } from "~/routes/app-layout";

export function meta() {
  return [{ title: "Today · Nines" }];
}

function fuelEnabled(me: AppShellContext) {
  if (!me.station) return false;
  if (typeof me.station.fuelModuleEnabled === "boolean") return me.station.fuelModuleEnabled;
  return me.station.industry === "FUEL_STATION" || me.station.industry == null;
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || "there";
}

function toBigInt(value?: string | null): bigint {
  try {
    return BigInt(value ?? "0");
  } catch {
    return 0n;
  }
}

function formatCompactPesos(centavos: string): string {
  const num = Number(toBigInt(centavos)) / 100;
  const abs = Math.abs(num);
  const sign = num < 0 ? "−" : "";
  if (abs >= 1_000_000) return `${sign}₱${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 10_000) return `${sign}₱${(abs / 1_000).toFixed(1)}K`;
  return formatCentavos(centavos);
}

function formatSplitPesos(centavos: string): { whole: string; frac: string } {
  const full = formatCentavos(centavos);
  const dot = full.lastIndexOf(".");
  if (dot === -1) return { whole: full, frac: "" };
  return { whole: full.slice(0, dot), frac: full.slice(dot) };
}

function formatCompactLitres(centilitres: string): string {
  const litres = Number(toBigInt(centilitres)) / 100;
  if (litres >= 1000) return `${(litres / 1000).toFixed(1)}K L`;
  return `${Math.round(litres).toLocaleString()} L`;
}

function shortDate(iso: string): string {
  if (!iso) return "";
  try {
    const dt = new Date(`${iso}T00:00:00`);
    return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return iso;
  }
}

function creditPercent(customer: CustomerSummary): number | null {
  const limit = toBigInt(customer.creditLimitCentavos);
  if (customer.allowsCharge === false || limit <= 0n) return null;
  const balance = toBigInt(customer.balanceCentavos);
  if (balance <= 0n) return 0;
  return Math.min(100, Math.round(Number((balance * 100n) / limit)));
}

type CustomerFilter = "all" | "owed" | "near";

type TodoItem = {
  id: string;
  title: string;
  subtitle: string;
  amount: string;
  amountTone?: "neg" | "default";
  actionLabel: string;
  actionPrimary?: boolean;
  href: string;
};

export default function DashboardPage() {
  const me = useOutletContext<AppShellContext>();
  const fuel = fuelEnabled(me);

  const { data, error, loading } = useFetch<Dashboard>("/api/dashboard");
  const customersRes = useFetch<{ outstandingCentavos: string; customers: CustomerSummary[] }>("/api/customers", {
    fallback: { outstandingCentavos: "0", customers: [] },
  });
  const monthlyRes = useFetch<MonthlyReport>(me.month ? `/api/reports/monthly?month=${me.month}` : null, {
    gracefulEmpty: true,
  });
  const tanksRes = useFetch<{ tanks: Tank[] }>(fuel ? "/api/fuel/tanks" : null, {
    fallback: { tanks: [] },
  });

  const [barMetric, setBarMetric] = useState<"pesos" | "liters">("pesos");
  const [customerFilter, setCustomerFilter] = useState<CustomerFilter>("all");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<CustomerDetail | null>(null);

  const customers = customersRes.data?.customers ?? [];

  const filteredCustomers = useMemo(() => {
    if (customerFilter === "owed") {
      return customers.filter((c) => toBigInt(c.balanceCentavos) > 0n);
    }
    if (customerFilter === "near") {
      return customers.filter((c) => {
        const pct = creditPercent(c);
        return pct != null && pct >= 70;
      });
    }
    return customers;
  }, [customers, customerFilter]);

  useEffect(() => {
    if (filteredCustomers.length === 0) {
      setSelectedCustomerId(null);
      return;
    }
    if (!selectedCustomerId || !filteredCustomers.some((c) => c.id === selectedCustomerId)) {
      const top =
        filteredCustomers.find((c) => toBigInt(c.balanceCentavos) > 0n) ?? filteredCustomers[0];
      setSelectedCustomerId(top.id);
    }
  }, [filteredCustomers, selectedCustomerId]);

  useEffect(() => {
    let active = true;
    if (!selectedCustomerId) {
      setSelectedDetail(null);
      return;
    }
    api<CustomerDetail>(`/api/customers/${selectedCustomerId}`)
      .then((detail) => {
        if (active) setSelectedDetail(detail);
      })
      .catch(() => {
        if (active) setSelectedDetail(null);
      });
    return () => {
      active = false;
    };
  }, [selectedCustomerId]);

  const selectedSummary = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) ?? null,
    [customers, selectedCustomerId],
  );

  // Build actionable To-do list from live data
  const todos = useMemo<TodoItem[]>(() => {
    const items: TodoItem[] = [];

    const topOwed = [...customers]
      .filter((c) => toBigInt(c.balanceCentavos) > 0n)
      .sort((a, b) => (toBigInt(b.balanceCentavos) > toBigInt(a.balanceCentavos) ? 1 : -1))[0];

    if (topOwed) {
      const pct = creditPercent(topOwed);
      items.push({
        id: "collect",
        title: `Collect from ${topOwed.name}`,
        subtitle: pct != null && pct >= 80 ? `${pct}% of credit limit used` : "Open customer balance",
        amount: formatCentavos(topOwed.balanceCentavos),
        actionLabel: "Record",
        actionPrimary: true,
        href: `/customers/${topOwed.id}`,
      });
    }

    if (data && toBigInt(data.todayOverShortCentavos) < 0n) {
      const short = describeOverShort(data.todayOverShortCentavos);
      items.push({
        id: "cash-short",
        title: fuel ? "Shift cash is short" : "Drawer cash is short",
        subtitle: "Check the drawer count before closing",
        amount: short.label,
        amountTone: "neg",
        actionLabel: "Review",
        href: fuel ? "/shifts" : "/cash",
      });
    }

    if (fuel && tanksRes.data?.tanks) {
      const lowTank = tanksRes.data.tanks.find((tank) => {
        const cap = toBigInt(tank.capacityCentilitres);
        const book = toBigInt(tank.bookCentilitres);
        return cap > 0n && Number((book * 100n) / cap) <= 30;
      });
      if (lowTank) {
        const cap = toBigInt(lowTank.capacityCentilitres);
        const book = toBigInt(lowTank.bookCentilitres);
        const pct = cap > 0n ? Math.round(Number((book * 100n) / cap)) : 0;
        items.push({
          id: `tank-${lowTank.id}`,
          title: `Order ${lowTank.productName || lowTank.name}`,
          subtitle: `${lowTank.name} at ${pct}%`,
          amount: `${formatLitres(lowTank.bookCentilitres)} L`,
          actionLabel: "Order",
          href: "/fuel/deliveries",
        });
      }
    }

    if (data && toBigInt(data.payablesCentavos) > 0n && items.length < 3) {
      items.push({
        id: "payables",
        title: "Review supplier bills",
        subtitle: "Open payables due",
        amount: formatCentavos(data.payablesCentavos),
        actionLabel: "Open",
        href: "/payables",
      });
    }

    return items.slice(0, 3);
  }, [customers, data, fuel, tanksRes.data]);

  // Tender / account split for Cash panel
  const tenderMeters = useMemo(() => {
    const cash = Number(toBigInt(monthlyRes.data?.cashCentavos ?? data?.todaySalesCentavos ?? "0"));
    const card = Number(toBigInt(monthlyRes.data?.cardCentavos ?? "0"));
    const credit = Number(toBigInt(monthlyRes.data?.creditCentavos ?? data?.receivablesCentavos ?? "0"));
    const total = Math.max(cash + card + credit, 1);

    return [
      {
        label: "Cash drawer & safe",
        amount: formatCompactPesos(String(Math.round(cash))),
        pct: Math.round((cash / total) * 100),
        tone: "blue" as MeterTone,
      },
      {
        label: "Bank / card / GCash",
        amount: formatCompactPesos(String(Math.round(card))),
        pct: Math.round((card / total) * 100),
        tone: "cyan" as MeterTone,
      },
      {
        label: "On account (credit)",
        amount: formatCompactPesos(String(Math.round(credit))),
        pct: Math.round((credit / total) * 100),
        tone: "slate" as MeterTone,
      },
    ];
  }, [monthlyRes.data, data]);

  // Pixel bar chart items
  const barItems = useMemo<PixelBarItem[]>(() => {
    const products = monthlyRes.data?.products ?? [];
    if (fuel && products.length > 0) {
      const tones: MeterTone[] = ["blue", "cyan", "slate", "violet"];
      return products.slice(0, 4).map((prod, idx) => ({
        label: prod.name,
        value:
          barMetric === "liters"
            ? Number(toBigInt(prod.litresCentilitres))
            : Number(toBigInt(prod.amountCentavos)),
        valueLabel:
          barMetric === "liters"
            ? formatCompactLitres(prod.litresCentilitres)
            : formatCompactPesos(prod.amountCentavos),
        tone: tones[idx % tones.length],
      }));
    }
    if (!data) return [];
    return [
      { label: "Sales", value: Number(toBigInt(data.monthSalesCentavos)), valueLabel: formatCompactPesos(data.monthSalesCentavos), tone: "blue" },
      { label: "Net sales", value: Number(toBigInt(data.monthNetSalesCentavos)), valueLabel: formatCompactPesos(data.monthNetSalesCentavos), tone: "cyan" },
      { label: "Receivables", value: Number(toBigInt(data.receivablesCentavos)), valueLabel: formatCompactPesos(data.receivablesCentavos), tone: "slate" },
      { label: "Expenses", value: Number(toBigInt(data.monthExpensesCentavos)), valueLabel: formatCompactPesos(data.monthExpensesCentavos), tone: "violet" },
    ];
  }, [monthlyRes.data, data, fuel, barMetric]);

  const totalMonthLitres = useMemo(() => {
    const products = monthlyRes.data?.products ?? [];
    const sum = products.reduce((acc, p) => acc + toBigInt(p.litresCentilitres), 0n);
    return sum > 0n ? formatCompactLitres(String(sum)) : null;
  }, [monthlyRes.data]);

  const trendLabels = useMemo(() => (data?.series ?? []).map((pt) => shortDate(pt.date)), [data]);
  const trendSeries = useMemo(() => {
    const pts = data?.series ?? [];
    const salesVals = pts.map((pt) => Number(toBigInt(pt.salesCentavos)) / 100);
    const netVals = pts.map((pt) => (Number(toBigInt(pt.salesCentavos)) / 100) * 0.892);
    return [
      { name: "Gross sales", tone: "blue" as MeterTone, values: salesVals },
      { name: "Net of VAT", tone: "cyan" as MeterTone, values: netVals },
    ];
  }, [data]);

  const todaySalesSplit = formatSplitPesos(data?.todaySalesCentavos ?? "0");
  const overShort = describeOverShort(data?.todayOverShortCentavos ?? "0");
  const monthSalesNum = Number(toBigInt(data?.monthSalesCentavos));
  const monthExpensesNum = Number(toBigInt(data?.monthExpensesCentavos));
  const netRatioPct =
    monthSalesNum > 0
      ? Math.max(0, Math.min(100, Math.round(((monthSalesNum - monthExpensesNum) / monthSalesNum) * 100)))
      : 0;

  const todayFormatted = data?.today ? formatDate(data.today) : me.today ? formatDate(me.today) : "Today";
  const businessNoun = fuel ? "the station" : "the business";

  return (
    <div className="grid gap-4">
      <div className="mb-1 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-foreground">Today</h1>
          <p className="mt-1.5 text-[14px] text-muted-foreground">
            {todayFormatted} · how {businessNoun} is doing and what needs you.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline">
            <Link to="/reports">
              <Calendar className="h-4 w-4" />
              Last 14 days
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/reports">
              <Download className="h-4 w-4" />
              Export
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to={fuel ? "/shifts/new" : "/cash"}>
              <Clock className="h-4 w-4" />
              {fuel ? "Record shift" : "Close day"}
            </Link>
          </Button>
          <Button asChild>
            <Link to="/sales/new">
              <Plus className="h-4 w-4" />
              New sale
            </Link>
          </Button>
        </div>
      </div>

      {loading ? <LoadingBlock label="Loading today’s books…" /> : null}
      {error ? (
        <div className="nines-panel border-[var(--neg)]/40 bg-[var(--neg-bg)] px-4 py-3 text-[13.5px] text-[var(--neg)]">
          {error}
        </div>
      ) : null}

      {data ? (
        <>
          {/* Hero 3-column grid */}
          <section className="grid gap-3.5 lg:grid-cols-[1.25fr_1fr_1fr]">
            {/* 1. Today's Sales & Cash Position */}
            <div className="nines-panel flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <b className="flex items-center gap-2 text-[14.5px] font-semibold">
                    <SeriesSquare tone="blue" />
                    Today’s sales
                  </b>
                  <Badge
                    variant={
                      overShort.tone === "short"
                        ? "destructive"
                        : overShort.tone === "over"
                          ? "success"
                          : "success"
                    }
                    dot
                    data-testid="today-over-short"
                  >
                    {overShort.tone === "even" ? "Books balanced" : overShort.label}
                  </Badge>
                </div>

                <div
                  className="mt-2.5 text-[40px] font-semibold leading-none tracking-[-0.035em] tabular-nums text-foreground sm:text-[44px]"
                  data-testid="today-sales"
                >
                  {todaySalesSplit.whole}
                  {todaySalesSplit.frac ? (
                    <small className="text-[0.5em] tracking-[-0.02em] text-[var(--faint)]">
                      {todaySalesSplit.frac}
                    </small>
                  ) : null}
                </div>

                <p className="mt-2 flex flex-wrap items-center gap-2 text-[12.5px] text-muted-foreground">
                  <span>
                    Expenses today{" "}
                    <b className="font-medium text-foreground" data-testid="today-expenses">
                      {formatCentavos(data.todayExpensesCentavos)}
                    </b>
                  </span>
                  <span>·</span>
                  <span>{data.vatRegistered ? "VAT 12% inclusive" : "Non-VAT"}</span>
                </p>
              </div>

              <div className="mt-5 grid gap-3">
                {tenderMeters.map((meter) => (
                  <BlockMeter
                    key={meter.label}
                    total={28}
                    percent={meter.pct}
                    tone={meter.tone}
                    size="sm"
                    label={meter.label}
                    valueText={`${meter.amount} · ${meter.pct}%`}
                  />
                ))}
              </div>
            </div>

            {/* 2. Sales this month */}
            <div className="nines-panel flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <b className="flex items-center gap-2 text-[14.5px] font-semibold">
                    <SeriesSquare tone="blue" />
                    Sales this month
                  </b>
                  <Badge variant="secondary">{data.month}</Badge>
                </div>

                <div className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.035em] tabular-nums text-foreground">
                  {formatCompactPesos(data.monthSalesCentavos)}
                </div>

                <div className="mt-4">
                  <BlockMeter
                    total={24}
                    percent={netRatioPct}
                    tone="blue"
                    label="Margin after expenses"
                    valueText={`${netRatioPct}%`}
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-1.5">
                <StatTile label="Expenses" value={formatCompactPesos(data.monthExpensesCentavos)} />
                <StatTile
                  label={totalMonthLitres ? "Liters" : "Output VAT"}
                  value={totalMonthLitres ?? formatCompactPesos(data.monthOutputVatCentavos)}
                />
                <StatTile
                  label="Payables"
                  value={formatCompactPesos(data.payablesCentavos)}
                  valueClassName={toBigInt(data.payablesCentavos) === 0n ? "text-[var(--pos)]" : undefined}
                />
              </div>
            </div>

            {/* 3. To do today */}
            <div className="nines-panel flex flex-col p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <b className="text-[14.5px] font-semibold">To do today</b>
                {todos.length === 0 ? (
                  <Badge variant="success" dot>
                    Done
                  </Badge>
                ) : (
                  <Badge variant="secondary">{todos.length} left</Badge>
                )}
              </div>

              {todos.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center py-4 text-center">
                  <PixelArt kind="done" px={7} className="mb-2.5" />
                  <p className="text-[15px] font-semibold text-foreground">
                    All caught up, {firstName(me.user?.name ?? "")}
                  </p>
                  <p className="mt-1 max-w-[260px] text-[12.5px] text-muted-foreground">
                    {fuel
                      ? "Shifts counted, payments recorded, tanks look fine. Go grab a merienda."
                      : "Cash balanced, bills clear, books up to date. Go grab a merienda."}
                  </p>
                </div>
              ) : (
                <div className="grid gap-1.5">
                  {todos.map((item) => (
                    <div
                      key={item.id}
                      className="nines-tile grid grid-cols-[1fr_auto] items-center gap-2.5 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <b className="block truncate text-[13.5px] font-medium text-foreground">{item.title}</b>
                        <span className="block truncate text-[12px] text-muted-foreground">{item.subtitle}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-right">
                        <span
                          className={cn(
                            "text-[13px] font-semibold tabular-nums",
                            item.amountTone === "neg" ? "text-[var(--neg)]" : "text-foreground",
                          )}
                        >
                          {item.amount}
                        </span>
                        <Button asChild size="sm" variant={item.actionPrimary ? "default" : "outline"}>
                          <Link to={item.href}>{item.actionLabel}</Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Middle 2-column charts */}
          <section className="grid gap-3.5 lg:grid-cols-[1.3fr_1fr]">
            <div className="nines-panel p-5">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-[18px] font-semibold leading-snug tracking-[-0.015em]">
                    {fuel && (monthlyRes.data?.products?.length ?? 0) > 0 ? "Sales by fuel type" : "Monthly breakdown"}
                  </h2>
                  <p className="mt-1 text-[12.5px] text-muted-foreground">
                    {fuel && (monthlyRes.data?.products?.length ?? 0) > 0
                      ? "Pixel bars scaled by monthly volume"
                      : "Sales, net revenue, receivables, and expenses"}
                  </p>
                </div>
                {fuel && (monthlyRes.data?.products?.length ?? 0) > 0 ? (
                  <SegmentedControl
                    value={barMetric}
                    onChange={setBarMetric}
                    options={[
                      { value: "liters", label: "Liters" },
                      { value: "pesos", label: "Pesos" },
                    ]}
                  />
                ) : null}
              </div>

              {barItems.every((item) => item.value === 0) ? (
                <EmptyState
                  art={fuel ? "pump" : "coins"}
                  artPx={6}
                  className="border-0 bg-transparent py-6 shadow-none"
                  title={fuel ? "Pumps are warming up" : "No sales yet this month"}
                  description={
                    fuel
                      ? "No sales yet. They'll appear here as shifts or invoices are recorded."
                      : "Record your first sale to see your monthly breakdown here."
                  }
                  action={
                    <Button asChild size="sm">
                      <Link to="/sales/new">New sale</Link>
                    </Button>
                  }
                />
              ) : (
                <PixelBarChart items={barItems} columns={8} />
              )}
            </div>

            <div className="nines-panel p-5">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-[18px] font-semibold leading-snug tracking-[-0.015em]">Daily sales trend</h2>
                  <p className="mt-1 text-[12.5px] text-muted-foreground">Last 14 days · gross vs. net of VAT</p>
                </div>
                <div className="flex items-center gap-3 text-[12px] text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <SeriesSquare tone="blue" />
                    Gross
                  </span>
                  <span className="flex items-center gap-1.5">
                    <SeriesSquare tone="cyan" />
                    Net
                  </span>
                </div>
              </div>

              {data.series.every((pt) => pt.salesCentavos === "0") ? (
                <EmptyState
                  art={fuel ? "pump" : "receipt"}
                  artPx={6}
                  className="border-0 bg-transparent py-6 shadow-none"
                  title="No trend data yet"
                  description="Once daily sales or shifts come in, the 14-day dotted trend will draw here."
                />
              ) : (
                <DottedTrendChart labels={trendLabels} series={trendSeries} />
              )}
            </div>
          </section>

          {/* Bottom split: Customers table + selected customer detail */}
          <section className="grid gap-3.5 lg:grid-cols-[1fr_380px]">
            <div className="nines-panel overflow-hidden px-2 pb-2 pt-4">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-3 px-3">
                <div>
                  <h2 className="text-[18px] font-semibold leading-snug tracking-[-0.015em]">
                    Customers with balances
                  </h2>
                  <p className="mt-1 text-[12.5px] text-muted-foreground">
                    {formatCentavos(data.receivablesCentavos)} owed across {customers.length} customers
                  </p>
                </div>
                <SegmentedControl
                  value={customerFilter}
                  onChange={setCustomerFilter}
                  options={[
                    { value: "all", label: "All" },
                    { value: "owed", label: "Owes you" },
                    { value: "near", label: "Near limit" },
                  ]}
                />
              </div>

              {filteredCustomers.length === 0 ? (
                <EmptyState
                  art="coins"
                  artPx={8}
                  className="border-0 bg-transparent py-10 shadow-none"
                  title={customerFilter === "all" ? "Nobody owes you a peso" : "No customers match this filter"}
                  description={
                    customerFilter === "all"
                      ? "Every customer has paid up. When you sell on credit, their balance will show here."
                      : "Switch back to All to see every customer profile."
                  }
                  action={
                    <>
                      <Button asChild>
                        <Link to="/customers">Add customer</Link>
                      </Button>
                      <Button asChild variant="outline">
                        <Link to="/sales/new">Sell on credit</Link>
                      </Button>
                    </>
                  }
                />
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="nines-table-head">Customer</th>
                          <th className="nines-table-head">Credit used</th>
                          <th className="nines-table-head">Status</th>
                          <th className="nines-table-head text-right">Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCustomers.map((customer) => {
                          const bal = toBigInt(customer.balanceCentavos);
                          const pct = creditPercent(customer);
                          const isSelected = customer.id === selectedCustomerId;
                          const meterTone: MeterTone =
                            pct != null && pct >= 85 ? "warn" : pct != null && pct >= 100 ? "neg" : "blue";

                          return (
                            <tr
                              key={customer.id}
                              onClick={() => setSelectedCustomerId(customer.id)}
                              className={cn(
                                "cursor-pointer border-b border-border transition-colors last:border-0 hover:bg-[var(--overlay)]",
                                isSelected && "bg-[var(--overlay)]",
                              )}
                            >
                              <td className="nines-table-cell">
                                <b className="block font-semibold text-foreground">{customer.name}</b>
                                <span
                                  className={cn(
                                    "mt-0.5 block text-[12px] text-muted-foreground",
                                    customer.tin && "font-mono",
                                  )}
                                >
                                  {customer.tin
                                    ? `TIN ${customer.tin}`
                                    : customer.allowsCharge === false
                                      ? "Individual · Cash only"
                                      : customer.type === "ORGANIZATION"
                                        ? "Organization"
                                        : "Individual"}
                                </span>
                              </td>
                              <td className="nines-table-cell w-[210px]">
                                {pct == null ? (
                                  <span className="text-[12.5px] text-muted-foreground">—</span>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <BlockMeter total={18} percent={pct} tone={meterTone} size="sm" className="flex-1" />
                                    <span className="w-8 text-right text-[12px] text-muted-foreground">{pct}%</span>
                                  </div>
                                )}
                              </td>
                              <td className="nines-table-cell">
                                {customer.allowsCharge === false ? (
                                  <Badge variant="secondary">Cash</Badge>
                                ) : bal === 0n ? (
                                  <Badge variant="success" dot>
                                    Settled
                                  </Badge>
                                ) : pct != null && pct >= 85 ? (
                                  <Badge variant="destructive" dot>
                                    Near limit
                                  </Badge>
                                ) : (
                                  <Badge variant="warning" dot>
                                    Open balance
                                  </Badge>
                                )}
                              </td>
                              <td className="nines-table-cell text-right font-semibold text-foreground">
                                {formatCentavos(customer.balanceCentavos)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="px-3">
                    <EndOfList label={`That’s everyone · ${filteredCustomers.length} customer${filteredCustomers.length === 1 ? "" : "s"}`} />
                  </div>
                </>
              )}
            </div>

            {/* Right customer detail panel */}
            <aside className="nines-panel flex flex-col justify-between p-5">
              {selectedSummary ? (
                <>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <b className="truncate text-[15px] font-semibold text-foreground">{selectedSummary.name}</b>
                      <Badge
                        variant={
                          toBigInt(selectedSummary.balanceCentavos) === 0n
                            ? "success"
                            : (creditPercent(selectedSummary) ?? 0) >= 85
                              ? "destructive"
                              : "warning"
                        }
                      >
                        {toBigInt(selectedSummary.balanceCentavos) === 0n
                          ? "Settled"
                          : (creditPercent(selectedSummary) ?? 0) >= 85
                            ? "Watch"
                            : "Open"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[12.5px] text-muted-foreground">
                      {[selectedDetail?.contactPerson, selectedSummary.phone || "No phone"].filter(Boolean).join(" · ")}
                    </p>

                    <div className="nines-tile my-4 rounded-[14px] p-4">
                      <span className="text-[12px] font-medium text-muted-foreground">Owes you</span>
                      <div className="mt-1 text-[30px] font-semibold leading-tight tracking-[-0.03em] tabular-nums text-foreground">
                        {formatCentavos(selectedSummary.balanceCentavos)}
                      </div>
                      {creditPercent(selectedSummary) != null ? (
                        <div className="mt-3">
                          <BlockMeter
                            total={20}
                            percent={creditPercent(selectedSummary) ?? 0}
                            tone={(creditPercent(selectedSummary) ?? 0) >= 85 ? "warn" : "blue"}
                            size="sm"
                            label={`${creditPercent(selectedSummary)}% of ${formatCompactPesos(selectedSummary.creditLimitCentavos ?? "0")} limit`}
                            valueText={`${formatCompactPesos(
                              String(
                                toBigInt(selectedSummary.creditLimitCentavos) > toBigInt(selectedSummary.balanceCentavos)
                                  ? toBigInt(selectedSummary.creditLimitCentavos) - toBigInt(selectedSummary.balanceCentavos)
                                  : 0n,
                              ),
                            )} left`}
                          />
                        </div>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      <StatTile
                        label="Tax"
                        value={
                          selectedSummary.taxTreatment === "VAT_EXEMPT"
                            ? "Exempt"
                            : selectedSummary.taxTreatment === "ZERO_RATED"
                              ? "0%"
                              : "VAT 12%"
                        }
                      />
                      <StatTile
                        label="Terms"
                        value={
                          selectedDetail?.paymentTermsDays
                            ? `Net ${selectedDetail.paymentTermsDays}`
                            : selectedSummary.allowsCharge === false
                              ? "Cash"
                              : "Open"
                        }
                      />
                      <StatTile
                        label="Type"
                        value={selectedSummary.type === "ORGANIZATION" ? "Org" : "Indiv."}
                      />
                    </div>

                    <p className="mb-1.5 mt-4 text-[12px] font-medium text-muted-foreground">Recent charges</p>
                    {selectedDetail && selectedDetail.charges.length > 0 ? (
                      <div className="divide-y divide-border">
                        {selectedDetail.charges.slice(0, 3).map((charge) => (
                          <div key={charge.id} className="flex items-center justify-between gap-2 py-2.5 text-[13px]">
                            <div className="min-w-0">
                              <span className="block truncate font-mono text-[12.5px] text-foreground">
                                {charge.note || "Credit charge"}
                              </span>
                              <span className="block text-[12px] text-muted-foreground">
                                {formatDate(charge.businessDate)}
                                {charge.dueDate ? ` · due ${formatDate(charge.dueDate)}` : ""}
                              </span>
                            </div>
                            <b className="shrink-0 tabular-nums text-foreground">
                              {formatCentavos(charge.amountCentavos)}
                            </b>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="py-3 text-[12.5px] text-muted-foreground">No open charges for this customer.</p>
                    )}
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Button asChild className="flex-1">
                      <Link to={`/customers/${selectedSummary.id}`}>Record payment</Link>
                    </Button>
                    <Button asChild variant="outline" className="flex-1">
                      <Link to={`/customers/${selectedSummary.id}`}>View profile</Link>
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                  <PixelArt kind="coins" px={7} className="mb-3" />
                  <p className="text-[15px] font-semibold">Pick a customer</p>
                  <p className="mt-1 text-[12.5px] text-muted-foreground">
                    Click any row on the left to inspect credit usage and open charges.
                  </p>
                </div>
              )}
            </aside>
          </section>
        </>
      ) : null}
    </div>
  );
}
