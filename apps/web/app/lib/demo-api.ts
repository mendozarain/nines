import { CORE_CHART_OF_ACCOUNTS, FUEL_CHART_OF_ACCOUNTS, addDays, manilaMonth, manilaToday } from "@nines/shared";
import type {
  BalanceSheet,
  CashReconciliation,
  CatalogItem,
  CustomerDetail,
  CustomerStatement,
  CustomerSummary,
  DailyReport,
  Dashboard,
  Expense,
  FixedAsset,
  FuelDelivery,
  IncomeStatement,
  JournalEntry,
  LedgerAccount,
  Me,
  MonthlyReport,
  PayrollEntry,
  SalesInvoice,
  Shift,
  StationDetails,
  SupplierDetail,
  SupplierSummary,
  Tank,
  TankDip,
  TaxCalendarItem,
  TrialBalanceRow,
  VatReport,
} from "~/lib/types";

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

type DemoProfileKey = "fuel" | "shop";

const PROFILE_KEY = "nines-demo-profile";
const AUTH_KEY = "nines-demo-authed";

export function isDemoAuthenticated(): boolean {
  if (!DEMO_MODE) return false;
  if (typeof window === "undefined") return true;
  return localStorage.getItem(AUTH_KEY) !== "0";
}

export function getDemoProfile(): DemoProfileKey {
  if (typeof window === "undefined") return "fuel";
  const saved = localStorage.getItem(PROFILE_KEY);
  return saved === "shop" ? "shop" : "fuel";
}

export function setDemoProfile(profile: DemoProfileKey) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PROFILE_KEY, profile);
  localStorage.setItem(AUTH_KEY, "1");
}

export function demoSignIn(email: string): { ok: true } | { ok: false; error: string } {
  const normalized = email.trim().toLowerCase();
  if (normalized === "shop@nines.local") {
    setDemoProfile("shop");
    return { ok: true };
  }
  if (normalized === "demo@nines.local" || normalized.length > 0) {
    setDemoProfile("fuel");
    return { ok: true };
  }
  return { ok: false, error: "Enter demo@nines.local or shop@nines.local to preview." };
}

export function demoSignOut() {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTH_KEY, "0");
}

function toCentavos(raw: unknown): string {
  const cleaned = String(raw ?? "0").replace(/[₱,\s]/g, "");
  const num = Number.parseFloat(cleaned);
  if (!Number.isFinite(num)) return "0";
  return String(Math.round(num * 100));
}

function toCentilitres(raw: unknown): string {
  const num = Number.parseFloat(String(raw ?? "0").replace(/[,\s]/g, ""));
  if (!Number.isFinite(num)) return "0";
  return String(Math.round(num * 100));
}

type DemoState = {
  me: Me;
  station: StationDetails;
  dashboard: Dashboard;
  customers: CustomerDetail[];
  suppliers: SupplierDetail[];
  invoices: SalesInvoice[];
  expenses: Expense[];
  items: CatalogItem[];
  tanks: Tank[];
  deliveries: FuelDelivery[];
  dips: TankDip[];
  shifts: Shift[];
  reconciliations: CashReconciliation[];
  journals: JournalEntry[];
  assets: FixedAsset[];
  payroll: PayrollEntry[];
  monthlyProducts: { name: string; litresCentilitres: string; amountCentavos: string }[];
};

function buildFuelState(): DemoState {
  const today = manilaToday();
  const month = manilaMonth();
  const seriesValues = [
    4120000, 4480000, 4390000, 4850000, 5120000, 4960000, 5410000,
    5290000, 5680000, 5520000, 5940000, 5780000, 6190000, 6420000,
  ];
  const series = seriesValues.map((val, i) => ({
    date: addDays(today, -(13 - i)),
    salesCentavos: String(val),
  }));

  const station: StationDetails = {
    id: "st-bautista",
    name: "Bautista Fuel Point",
    tin: "449-221-308-000",
    address: "128 Marcos Highway, Barangay Mayamot, Antipolo City, Rizal",
    vatRegistered: true,
    industry: "FUEL_STATION",
    fuelModuleEnabled: true,
    taxRegime: "VAT",
    percentageTaxRateBps: 300,
    products: [
      { id: "p-diesel", name: "Diesel", pricePerLitreCentavos: "5585", active: true, sortOrder: 0 },
      { id: "p-prem", name: "Premium 95", pricePerLitreCentavos: "6675", active: true, sortOrder: 1 },
      { id: "p-unl", name: "Unleaded 91", pricePerLitreCentavos: "6140", active: true, sortOrder: 2 },
      { id: "p-lube", name: "Lubricants", pricePerLitreCentavos: "32000", active: true, sortOrder: 3 },
    ],
    pumps: [
      { id: "pmp-1", name: "Pump 1", productId: "p-diesel", productName: "Diesel", active: true, sortOrder: 0, lastClosingCentilitres: "1268400" },
      { id: "pmp-2", name: "Pump 2", productId: "p-diesel", productName: "Diesel", active: true, sortOrder: 1, lastClosingCentilitres: "994200" },
      { id: "pmp-3", name: "Pump 3", productId: "p-unl", productName: "Unleaded 91", active: true, sortOrder: 2, lastClosingCentilitres: "651800" },
      { id: "pmp-4", name: "Pump 4", productId: "p-prem", productName: "Premium 95", active: true, sortOrder: 3, lastClosingCentilitres: "420300" },
    ],
  };

  const customers: CustomerDetail[] = [
    {
      id: "cust-mang-juan",
      name: "Mang Juan Transport",
      contactPerson: "Juan Dela Cruz",
      phone: "0917 555 0142",
      tin: "300-111-222-000",
      address: "Cainta, Rizal",
      notes: "Jeepney units, pays every Friday.",
      type: "ORGANIZATION",
      allowsCharge: true,
      creditLimitCentavos: "5000000",
      paymentTermsDays: 30,
      taxTreatment: "VATABLE",
      withholdingRateBps: 100,
      chargesCentavos: "9300000",
      paymentsCentavos: "5000000",
      balanceCentavos: "4300000",
      aging: {
        currentCentavos: "2460000",
        days1to30Centavos: "1840000",
        days31to60Centavos: "0",
        days61to90Centavos: "0",
        over90Centavos: "0",
      },
      charges: [
        { id: "ch-1", businessDate: addDays(today, -36), dueDate: addDays(today, -6), amountCentavos: "1840000", note: "INV-00412 · Diesel fleet", shiftId: null, shiftName: null, invoiceId: "inv-412" },
        { id: "ch-2", businessDate: addDays(today, -5), dueDate: addDays(today, 25), amountCentavos: "2180000", note: "INV-00451 · Diesel fleet", shiftId: null, shiftName: null, invoiceId: "inv-451" },
        { id: "ch-3", businessDate: addDays(today, -12), dueDate: addDays(today, 18), amountCentavos: "280000", note: "INV-00438 · Lubricants", shiftId: null, shiftName: null, invoiceId: "inv-438" },
      ],
      payments: [
        { id: "pay-1", businessDate: addDays(today, -7), amountCentavos: "5000000", note: "Friday collection", withholdingCentavos: "50000", bir2307Reference: "2307-2026-0142" },
      ],
    },
    {
      id: "cust-rizal-logistics",
      name: "Rizal Logistics & Hauling",
      contactPerson: "Marco Villanueva",
      phone: "0918 442 9910",
      tin: "214-882-190-000",
      address: "Taytay, Rizal",
      notes: "Organization · Net 15",
      type: "ORGANIZATION",
      allowsCharge: true,
      creditLimitCentavos: "10000000",
      paymentTermsDays: 15,
      taxTreatment: "VATABLE",
      chargesCentavos: "8240000",
      paymentsCentavos: "3000000",
      balanceCentavos: "5240000",
      aging: {
        currentCentavos: "5240000",
        days1to30Centavos: "0",
        days31to60Centavos: "0",
        days61to90Centavos: "0",
        over90Centavos: "0",
      },
      charges: [
        { id: "ch-4", businessDate: addDays(today, -3), dueDate: addDays(today, 12), amountCentavos: "3120000", note: "INV-00456 · Diesel bulk", shiftId: null, shiftName: null, invoiceId: "inv-456" },
        { id: "ch-5", businessDate: addDays(today, -8), dueDate: addDays(today, 7), amountCentavos: "2120000", note: "INV-00442 · Diesel bulk", shiftId: null, shiftName: null },
      ],
      payments: [
        { id: "pay-2", businessDate: addDays(today, -10), amountCentavos: "3000000", note: "BDO online transfer" },
      ],
    },
    {
      id: "cust-brgy-san-roque",
      name: "Barangay San Roque",
      contactPerson: "Kagawad Luis",
      phone: "02 8123 4400",
      tin: "000-412-900-000",
      address: "Antipolo City",
      notes: "Government · VATable · Ambulance account",
      type: "ORGANIZATION",
      allowsCharge: true,
      creditLimitCentavos: "500000",
      paymentTermsDays: 15,
      taxTreatment: "VATABLE",
      chargesCentavos: "160000",
      paymentsCentavos: "80000",
      balanceCentavos: "80000",
      aging: {
        currentCentavos: "80000",
        days1to30Centavos: "0",
        days31to60Centavos: "0",
        days61to90Centavos: "0",
        over90Centavos: "0",
      },
      charges: [
        { id: "ch-6", businessDate: addDays(today, -12), dueDate: addDays(today, 3), amountCentavos: "80000", note: "Ambulance diesel", shiftId: "sh-1", shiftName: "Morning" },
      ],
      payments: [
        { id: "pay-3", businessDate: addDays(today, -2), amountCentavos: "80000", note: "Barangay check" },
      ],
    },
    {
      id: "cust-san-roque-coop",
      name: "San Roque Parish Coop",
      contactPerson: "Sister Maria",
      phone: "02 8123 4488",
      tin: "004-555-666-000",
      address: "Antipolo City",
      notes: "Organization · VAT-exempt",
      type: "ORGANIZATION",
      allowsCharge: true,
      creditLimitCentavos: "1000000",
      paymentTermsDays: 15,
      taxTreatment: "VAT_EXEMPT",
      taxExemptReason: "Agricultural cooperative VAT exemption",
      taxExemptReference: "BIR COE-2024-1188",
      chargesCentavos: "120000",
      paymentsCentavos: "120000",
      balanceCentavos: "0",
      charges: [],
      payments: [],
    },
    {
      id: "cust-ana-reyes",
      name: "Ana Reyes",
      phone: "0917 111 2233",
      tin: "123-456-789-000",
      address: "Antipolo City",
      notes: "Individual · Cash only",
      type: "INDIVIDUAL",
      allowsCharge: false,
      creditLimitCentavos: "0",
      paymentTermsDays: 0,
      taxTreatment: "VATABLE",
      chargesCentavos: "0",
      paymentsCentavos: "0",
      balanceCentavos: "0",
      charges: [],
      payments: [],
    },
  ];

  const invoices: SalesInvoice[] = [
    {
      id: "inv-456",
      number: "INV-00456",
      businessDate: today,
      customerId: "cust-rizal-logistics",
      customerName: "Rizal Logistics & Hauling",
      paymentMethod: "CHARGE",
      buyerName: "Rizal Logistics & Hauling",
      buyerTin: "214-882-190-000",
      buyerAddress: "Taytay, Rizal",
      taxTreatment: "VATABLE",
      isSeniorOrPwd: false,
      seniorPwdIdNumber: "",
      discountCentavos: "0",
      scPwdDiscountCentavos: "0",
      grossCentavos: "3120000",
      vatCentavos: "334286",
      netCentavos: "2785714",
      totalCentavos: "3120000",
      note: "Fleet diesel top-up",
      lines: [
        { id: "l-1", description: "Diesel", unit: "L", qtyScaled: "55864", unitPriceCentavos: "5585", amountCentavos: "3120000", vatCentavos: "334286" },
      ],
    },
    {
      id: "inv-451",
      number: "INV-00451",
      businessDate: addDays(today, -1),
      customerId: "cust-mang-juan",
      customerName: "Mang Juan Transport",
      paymentMethod: "CHARGE",
      buyerName: "Mang Juan Transport",
      buyerTin: "300-111-222-000",
      buyerAddress: "Cainta, Rizal",
      taxTreatment: "VATABLE",
      isSeniorOrPwd: false,
      seniorPwdIdNumber: "",
      discountCentavos: "0",
      scPwdDiscountCentavos: "0",
      grossCentavos: "2180000",
      vatCentavos: "233571",
      netCentavos: "1946429",
      totalCentavos: "2180000",
      note: "Jeepney fleet diesel",
      lines: [
        { id: "l-2", description: "Diesel", unit: "L", qtyScaled: "39033", unitPriceCentavos: "5585", amountCentavos: "2180000", vatCentavos: "233571" },
      ],
    },
    {
      id: "inv-449",
      number: "INV-00449",
      businessDate: today,
      customerId: "cust-ana-reyes",
      customerName: "Ana Reyes",
      paymentMethod: "CASH",
      buyerName: "Ana Reyes",
      buyerTin: "123-456-789-000",
      buyerAddress: "Antipolo City",
      taxTreatment: "VATABLE",
      isSeniorOrPwd: false,
      seniorPwdIdNumber: "",
      discountCentavos: "0",
      scPwdDiscountCentavos: "0",
      grossCentavos: "267000",
      vatCentavos: "28607",
      netCentavos: "238393",
      totalCentavos: "267000",
      note: "Full tank Premium 95",
      lines: [
        { id: "l-3", description: "Premium 95", unit: "L", qtyScaled: "4000", unitPriceCentavos: "6675", amountCentavos: "267000", vatCentavos: "28607" },
      ],
    },
    {
      id: "inv-438",
      number: "INV-00438",
      businessDate: addDays(today, -3),
      customerId: "cust-mang-juan",
      customerName: "Mang Juan Transport",
      paymentMethod: "CHARGE",
      buyerName: "Mang Juan Transport",
      buyerTin: "300-111-222-000",
      buyerAddress: "Cainta, Rizal",
      taxTreatment: "VATABLE",
      isSeniorOrPwd: false,
      seniorPwdIdNumber: "",
      discountCentavos: "0",
      scPwdDiscountCentavos: "0",
      grossCentavos: "280000",
      vatCentavos: "30000",
      netCentavos: "250000",
      totalCentavos: "280000",
      note: "Engine oil drums",
      lines: [
        { id: "l-4", description: "Synthetic Engine Oil 1L", unit: "bottle", qtyScaled: "800", unitPriceCentavos: "35000", amountCentavos: "280000", vatCentavos: "30000" },
      ],
    },
  ];

  const tanks: Tank[] = [
    { id: "tk-1", name: "Tank 1 · Diesel", productId: "p-diesel", productName: "Diesel", capacityCentilitres: "2000000", bookCentilitres: "1420000", avgCostPerLitreCentavos: "4800", active: true },
    { id: "tk-2", name: "Tank 2 · Unleaded 91", productId: "p-unl", productName: "Unleaded 91", capacityCentilitres: "1500000", bookCentilitres: "940000", avgCostPerLitreCentavos: "5200", active: true },
    { id: "tk-3", name: "Tank 3 · Premium 95", productId: "p-prem", productName: "Premium 95", capacityCentilitres: "1000000", bookCentilitres: "241000", avgCostPerLitreCentavos: "5850", active: true },
  ];

  const deliveries: FuelDelivery[] = [
    { id: "del-1", businessDate: addDays(today, -10), tankId: "tk-1", tankName: "Tank 1 · Diesel", productId: "p-diesel", productName: "Diesel", invoiceReference: "DR-10442", drLitresCentilitres: "1000000", measuredLitresCentilitres: "998500", unitCostPerLitreCentavos: "4800", freightCentavos: "15000", note: "Pacific Fuel Supply drop" },
    { id: "del-2", businessDate: addDays(today, -3), tankId: "tk-2", tankName: "Tank 2 · Unleaded 91", productId: "p-unl", productName: "Unleaded 91", invoiceReference: "DR-10488", drLitresCentilitres: "500000", measuredLitresCentilitres: "499200", unitCostPerLitreCentavos: "5200", freightCentavos: "8000", note: "Evening tanker" },
  ];

  const shifts: Shift[] = [
    {
      id: "sh-1",
      businessDate: today,
      name: "Shift 1 · Morning",
      notes: "Carlo M. · drawer vs. meters",
      cashCentavos: "4182000",
      cardCentavos: "1120000",
      creditCentavos: "1100000",
      expectedCentavos: "6420000",
      tenderedCentavos: "6402000",
      overShortCentavos: "-18000",
      readings: [
        { pumpId: "pmp-1", pumpName: "Pump 1", productName: "Diesel", openingCentilitres: "1200000", closingCentilitres: "1268400", litresCentilitres: "68400", pricePerLitreCentavos: "5585", amountCentavos: "3820140" },
        { pumpId: "pmp-3", pumpName: "Pump 3", productName: "Unleaded 91", openingCentilitres: "625000", closingCentilitres: "651800", litresCentilitres: "26800", pricePerLitreCentavos: "6140", amountCentavos: "1645520" },
        { pumpId: "pmp-4", pumpName: "Pump 4", productName: "Premium 95", openingCentilitres: "406000", closingCentilitres: "420300", litresCentilitres: "14300", pricePerLitreCentavos: "6675", amountCentavos: "954340" },
      ],
      charges: [
        { id: "sc-1", customerId: "cust-mang-juan", customerName: "Mang Juan Transport", amountCentavos: "1100000", note: "Diesel fleet" },
      ],
    },
    {
      id: "sh-2",
      businessDate: addDays(today, -1),
      name: "Shift 2 · Afternoon",
      notes: "Balanced",
      cashCentavos: "4190000",
      cardCentavos: "1000000",
      creditCentavos: "1000000",
      expectedCentavos: "6190000",
      tenderedCentavos: "6190000",
      overShortCentavos: "0",
      readings: [
        { pumpId: "pmp-1", pumpName: "Pump 1", productName: "Diesel", openingCentilitres: "1130000", closingCentilitres: "1200000", litresCentilitres: "70000", pricePerLitreCentavos: "5585", amountCentavos: "3909500" },
        { pumpId: "pmp-4", pumpName: "Pump 4", productName: "Premium 95", openingCentilitres: "371800", closingCentilitres: "406000", litresCentilitres: "34200", pricePerLitreCentavos: "6675", amountCentavos: "2280500" },
      ],
      charges: [],
    },
  ];

  const expenses: Expense[] = [
    { id: "exp-1", businessDate: today, category: "Supplies", payee: "Antipolo Trading", note: "Receipt rolls and gloves", amountCentavos: "125000" },
    { id: "exp-2", businessDate: addDays(today, -3), category: "Repairs", payee: "Reyes Pump Service", note: "Pump 2 nozzle calibration", amountCentavos: "340000" },
    { id: "exp-3", businessDate: addDays(today, -5), category: "Wages", payee: "Station crew", note: "Weekly crew wages", amountCentavos: "850000" },
    { id: "exp-4", businessDate: addDays(today, -8), category: "Utilities", payee: "Meralco", note: "Station electric bill", amountCentavos: "640000" },
  ];

  const suppliers: SupplierDetail[] = [
    {
      id: "sup-pacific",
      name: "Pacific Fuel Supply",
      tin: "220-118-445-000",
      notes: "Diesel and gasoline deliveries.",
      billsCentavos: "27500000",
      paymentsCentavos: "10000000",
      balanceCentavos: "17500000",
      bills: [
        { id: "b-1", businessDate: addDays(today, -12), dueDate: addDays(today, 2), reference: "DR-10442", note: "Diesel delivery, 10,000 L", amountCentavos: "18000000" },
        { id: "b-2", businessDate: addDays(today, -3), dueDate: addDays(today, 11), reference: "DR-10488", note: "Unleaded and Premium", amountCentavos: "9500000" },
      ],
      payments: [
        { id: "sp-1", businessDate: addDays(today, -6), amountCentavos: "10000000", note: "Partial payment, BDO transfer", billId: "b-1" },
      ],
    },
    {
      id: "sup-lube",
      name: "Metro Lube Supply",
      tin: "310-445-210-000",
      notes: "Engine oil and additives.",
      billsCentavos: "186000",
      paymentsCentavos: "186000",
      balanceCentavos: "0",
      bills: [
        { id: "b-3", businessDate: addDays(today, -10), dueDate: null, reference: "SI-3391", note: "Engine oil, 12 boxes", amountCentavos: "186000" },
      ],
      payments: [
        { id: "sp-2", businessDate: addDays(today, -10), amountCentavos: "186000", note: "Paid in cash on delivery", billId: "b-3" },
      ],
    },
  ];

  const items: CatalogItem[] = [
    { id: "it-1", name: "Synthetic Engine Oil 1L", unit: "bottle", priceCentavos: "35000", taxType: "VATABLE", active: true, stockQtyScaled: "4800" },
    { id: "it-2", name: "2T Motorcycle Oil 500mL", unit: "bottle", priceCentavos: "16500", taxType: "VATABLE", active: true, stockQtyScaled: "6400" },
    { id: "it-3", name: "Brake Fluid DOT 4", unit: "can", priceCentavos: "22000", taxType: "VATABLE", active: true, stockQtyScaled: "2000" },
    { id: "it-4", name: "Radiator Coolant 1L", unit: "bottle", priceCentavos: "18500", taxType: "VATABLE", active: true, stockQtyScaled: "3200" },
  ];

  const reconciliations: CashReconciliation[] = [
    {
      id: "rec-1",
      businessDate: today,
      shiftId: "sh-1",
      shiftName: "Shift 1 · Morning",
      cashier: "Carlo M.",
      openingFloatCentavos: "500000",
      cashSalesCentavos: "4200000",
      expectedCashCentavos: "4700000",
      countedCashCentavos: "4682000",
      overShortCentavos: "-18000",
      note: "Drawer counted twice; short ₱180",
    },
  ];

  return {
    me: {
      user: { id: "u-marina", name: "Marina Bautista", email: "demo@nines.local" },
      station,
      today,
      month,
    },
    station,
    dashboard: {
      today,
      month,
      vatRegistered: true,
      todaySalesCentavos: "6420000",
      todayExpensesCentavos: "125000",
      todayOverShortCentavos: "-18000",
      monthSalesCentavos: "142800000",
      monthExpensesCentavos: "1955000",
      monthNetSalesCentavos: "127500000",
      monthOutputVatCentavos: "15300000",
      receivablesCentavos: "9620000",
      payablesCentavos: "17500000",
      series,
    },
    customers,
    suppliers,
    invoices,
    expenses,
    items,
    tanks,
    deliveries,
    dips: [],
    shifts,
    reconciliations,
    journals: [
      {
        id: "je-1",
        businessDate: today,
        reference: "SH-001",
        memo: "Shift 1 fuel sales",
        lines: [
          { accountCode: "1010", accountName: "Cash on Hand", debitCentavos: "4182000", creditCentavos: "0" },
          { accountCode: "1100", accountName: "Accounts Receivable", debitCentavos: "1100000", creditCentavos: "0" },
          { accountCode: "1020", accountName: "Cash in Bank", debitCentavos: "1120000", creditCentavos: "0" },
          { accountCode: "6090", accountName: "Cash Over / Short", debitCentavos: "18000", creditCentavos: "0" },
          { accountCode: "4010", accountName: "Fuel Sales", debitCentavos: "0", creditCentavos: "5732143" },
          { accountCode: "2110", accountName: "Output VAT Payable", debitCentavos: "0", creditCentavos: "687857" },
        ],
      },
    ],
    assets: [
      { id: "fa-1", name: "Fuel Dispenser Unit #1–4", acquiredDate: "2024-06-15", costCentavos: "48000000", accumulatedDepreciationCentavos: "9600000", usefulLifeMonths: 60, note: "Forecourt dispensers" },
    ],
    payroll: [
      { id: "pr-1", businessDate: addDays(today, -5), employeeName: "Carlo Mendoza", grossCentavos: "425000", sssCentavos: "18000", philhealthCentavos: "10625", pagibigCentavos: "10000", withholdingCentavos: "0", netCentavos: "386375", note: "Weekly crew pay" },
    ],
    monthlyProducts: [
      { name: "Diesel", litresCentilitres: "1765400", amountCentavos: "98600000" },
      { name: "Premium 95", litresCentilitres: "296600", amountCentavos: "19800000" },
      { name: "Unleaded 91", litresCentilitres: "319200", amountCentavos: "19600000" },
      { name: "Lubricants", litresCentilitres: "15000", amountCentavos: "4800000" },
    ],
  };
}

function buildShopState(): DemoState {
  const today = manilaToday();
  const month = manilaMonth();
  const seriesValues = [
    185000, 210000, 195000, 240000, 265000, 230000, 285000,
    275000, 310000, 295000, 340000, 325000, 360000, 385000,
  ];
  const series = seriesValues.map((val, i) => ({
    date: addDays(today, -(13 - i)),
    salesCentavos: String(val),
  }));

  const station: StationDetails = {
    id: "st-cruz-shop",
    name: "Cruz Neighborhood Store",
    tin: "512-334-778-000",
    address: "45 Mabini Street, Barangay San Isidro, Cainta, Rizal",
    vatRegistered: true,
    industry: "GENERAL",
    fuelModuleEnabled: false,
    taxRegime: "VAT",
    percentageTaxRateBps: 300,
    products: [],
    pumps: [],
  };

  const customers: CustomerDetail[] = [
    {
      id: "shop-c-1",
      name: "Isidro Boarding House",
      contactPerson: "Tita Remy",
      phone: "0917 888 2211",
      tin: "418-221-009-000",
      address: "San Isidro, Cainta",
      notes: "Weekly grocery charge",
      type: "ORGANIZATION",
      allowsCharge: true,
      creditLimitCentavos: "300000",
      paymentTermsDays: 15,
      taxTreatment: "VATABLE",
      chargesCentavos: "212000",
      paymentsCentavos: "75000",
      balanceCentavos: "137000",
      charges: [
        { id: "sch-1", businessDate: today, dueDate: addDays(today, 15), amountCentavos: "137000", note: "INV-00003 · Groceries", shiftId: null, shiftName: null, invoiceId: "sinv-3" },
      ],
      payments: [
        { id: "spay-1", businessDate: addDays(today, -4), amountCentavos: "75000", note: "GCash payment" },
      ],
    },
    {
      id: "shop-c-2",
      name: "Walk-in Cash",
      phone: "",
      notes: "Daily retail buyers",
      type: "INDIVIDUAL",
      allowsCharge: false,
      creditLimitCentavos: "0",
      paymentTermsDays: 0,
      taxTreatment: "VATABLE",
      chargesCentavos: "0",
      paymentsCentavos: "0",
      balanceCentavos: "0",
      charges: [],
      payments: [],
    },
  ];

  const items: CatalogItem[] = [
    { id: "sit-1", name: "Rice 25kg", unit: "sack", priceCentavos: "145000", taxType: "VATABLE", active: true, stockQtyScaled: "3900" },
    { id: "sit-2", name: "Eggs (tray)", unit: "tray", priceCentavos: "28000", taxType: "VATABLE", active: true, stockQtyScaled: "2300" },
    { id: "sit-3", name: "Laundry soap", unit: "pc", priceCentavos: "1850", taxType: "VATABLE", active: true, stockQtyScaled: "10000" },
  ];

  const invoices: SalesInvoice[] = [
    {
      id: "sinv-3",
      number: "INV-00003",
      businessDate: today,
      customerId: "shop-c-1",
      customerName: "Isidro Boarding House",
      paymentMethod: "CHARGE",
      buyerName: "Isidro Boarding House",
      buyerTin: "418-221-009-000",
      buyerAddress: "Cainta, Rizal",
      taxTreatment: "VATABLE",
      isSeniorOrPwd: false,
      seniorPwdIdNumber: "",
      discountCentavos: "0",
      scPwdDiscountCentavos: "0",
      grossCentavos: "137000",
      vatCentavos: "14679",
      netCentavos: "122321",
      totalCentavos: "137000",
      note: "Weekly supplies",
      lines: [
        { id: "sl-1", description: "Laundry soap", unit: "pc", qtyScaled: "2000", unitPriceCentavos: "1850", amountCentavos: "37000" },
        { id: "sl-2", description: "Rice 25kg", unit: "sack", qtyScaled: "100", unitPriceCentavos: "100000", amountCentavos: "100000" },
      ],
    },
    {
      id: "sinv-2",
      number: "INV-00002",
      businessDate: addDays(today, -1),
      customerId: null,
      paymentMethod: "CASH",
      buyerName: "Walk-in",
      buyerTin: "",
      buyerAddress: "",
      taxTreatment: "VATABLE",
      isSeniorOrPwd: false,
      seniorPwdIdNumber: "",
      discountCentavos: "0",
      scPwdDiscountCentavos: "0",
      grossCentavos: "56000",
      vatCentavos: "6000",
      netCentavos: "50000",
      totalCentavos: "56000",
      note: "",
      lines: [{ id: "sl-3", description: "Eggs (tray)", unit: "tray", qtyScaled: "200", unitPriceCentavos: "28000", amountCentavos: "56000" }],
    },
  ];

  return {
    me: {
      user: { id: "u-elena", name: "Elena Cruz", email: "shop@nines.local" },
      station,
      today,
      month,
    },
    station,
    dashboard: {
      today,
      month,
      vatRegistered: true,
      todaySalesCentavos: "385000",
      todayExpensesCentavos: "42000",
      todayOverShortCentavos: "0",
      monthSalesCentavos: "4280000",
      monthExpensesCentavos: "985000",
      monthNetSalesCentavos: "3821429",
      monthOutputVatCentavos: "458571",
      receivablesCentavos: "137000",
      payablesCentavos: "0",
      series,
    },
    customers,
    suppliers: [],
    invoices,
    expenses: [
      { id: "sexp-1", businessDate: today, category: "Supplies", payee: "Cainta Public Market", note: "Packaging bags", amountCentavos: "42000" },
    ],
    items,
    tanks: [],
    deliveries: [],
    dips: [],
    shifts: [],
    reconciliations: [],
    journals: [],
    assets: [],
    payroll: [],
    monthlyProducts: [],
  };
}

const cache: Partial<Record<DemoProfileKey, DemoState>> = {};

function getState(): DemoState {
  const key = getDemoProfile();
  if (!cache[key]) {
    cache[key] = key === "shop" ? buildShopState() : buildFuelState();
  }
  return cache[key]!;
}

export async function handleDemoApi<T>(rawPath: string, init?: RequestInit): Promise<T> {
  const url = new URL(rawPath, "http://demo.local");
  const path = url.pathname;
  const method = (init?.method ?? "GET").toUpperCase();
  const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null;
  const state = getState();

  if (path === "/api/me") {
    if (!isDemoAuthenticated()) {
      return { user: null, station: null, today: state.me.today, month: state.me.month } as T;
    }
    return state.me as T;
  }

  if (path === "/api/dashboard") return state.dashboard as T;

  if (path === "/api/station") {
    if (method === "PATCH" && body) {
      state.station.name = String(body.name ?? state.station.name);
      state.station.tin = String(body.tin ?? state.station.tin);
      state.station.address = String(body.address ?? state.station.address);
      if (typeof body.vatRegistered === "boolean") state.station.vatRegistered = body.vatRegistered;
      state.me.station = state.station;
    }
    return state.station as T;
  }

  if (path === "/api/customers") {
    if (method === "POST" && body) {
      const created: CustomerDetail = {
        id: `cust-${Date.now()}`,
        name: String(body.name ?? "New Customer"),
        contactPerson: String(body.contactPerson ?? ""),
        phone: String(body.phone ?? ""),
        email: String(body.email ?? ""),
        tin: String(body.tin ?? ""),
        address: String(body.address ?? ""),
        notes: String(body.notes ?? ""),
        type: String(body.type ?? "INDIVIDUAL"),
        allowsCharge: body.allowsCharge !== false,
        creditLimitCentavos: toCentavos(body.creditLimit),
        paymentTermsDays: Number(body.paymentTermsDays ?? 0),
        taxTreatment: String(body.taxTreatment ?? "VATABLE"),
        isSeniorOrPwd: Boolean(body.isSeniorOrPwd),
        chargesCentavos: "0",
        paymentsCentavos: "0",
        balanceCentavos: "0",
        charges: [],
        payments: [],
      };
      state.customers.unshift(created);
      return created as T;
    }
    const outstanding = state.customers.reduce((sum, c) => sum + BigInt(c.balanceCentavos), 0n);
    const summaries: CustomerSummary[] = state.customers;
    return { outstandingCentavos: String(outstanding), customers: summaries } as T;
  }

  const customerMatch = path.match(/^\/api\/customers\/([^/]+)(?:\/(payments|charges|statement)(?:\/([^/]+))?)?$/);
  if (customerMatch) {
    const [, id, sub, itemId] = customerMatch;
    const customer = state.customers.find((c) => c.id === id);
    if (!customer) throw new Error("Customer not found");
    if (!sub) return customer as T;
    if (sub === "statement") {
      const statement: CustomerStatement = {
        customer,
        asOf: state.me.today,
        lines: [
          ...customer.charges.map((ch) => ({
            date: ch.businessDate,
            description: ch.note || "Charge",
            debitCentavos: ch.amountCentavos,
            creditCentavos: "0",
            balanceCentavos: customer.balanceCentavos,
          })),
          ...customer.payments.map((p) => ({
            date: p.businessDate,
            description: p.note || "Payment",
            debitCentavos: "0",
            creditCentavos: p.amountCentavos,
            balanceCentavos: customer.balanceCentavos,
          })),
        ],
      };
      return statement as T;
    }
    if (sub === "payments" && method === "POST" && body) {
      const amt = toCentavos(body.amount);
      customer.payments.unshift({
        id: `pay-${Date.now()}`,
        businessDate: String(body.businessDate ?? state.me.today),
        amountCentavos: amt,
        note: String(body.note ?? "Payment"),
        withholdingCentavos: toCentavos(body.withholding),
        bir2307Reference: String(body.bir2307Reference ?? ""),
      });
      customer.paymentsCentavos = String(BigInt(customer.paymentsCentavos) + BigInt(amt));
      const nextBal = BigInt(customer.chargesCentavos) - BigInt(customer.paymentsCentavos);
      customer.balanceCentavos = String(nextBal > 0n ? nextBal : 0n);
      const totalRec = state.customers.reduce((s, c) => s + BigInt(c.balanceCentavos), 0n);
      state.dashboard.receivablesCentavos = String(totalRec);
      return { ok: true } as T;
    }
    if (sub === "payments" && method === "DELETE" && itemId) {
      customer.payments = customer.payments.filter((p) => p.id !== itemId);
      return { ok: true } as T;
    }
    if (sub === "charges" && method === "POST" && body) {
      const amt = toCentavos(body.amount);
      customer.charges.unshift({
        id: `ch-${Date.now()}`,
        businessDate: String(body.businessDate ?? state.me.today),
        amountCentavos: amt,
        note: String(body.note ?? "Manual charge"),
        shiftId: null,
        shiftName: null,
      });
      customer.chargesCentavos = String(BigInt(customer.chargesCentavos) + BigInt(amt));
      customer.balanceCentavos = String(BigInt(customer.balanceCentavos) + BigInt(amt));
      return { ok: true } as T;
    }
  }

  if (path === "/api/sales") {
    if (method === "POST" && body) {
      const lines = Array.isArray(body.lines) ? body.lines : [];
      const total = lines.reduce(
        (sum: bigint, line: Record<string, unknown>) => sum + BigInt(toCentavos(line.amount ?? line.unitPrice ?? 0)),
        0n,
      );
      const inv: SalesInvoice = {
        id: `inv-${Date.now()}`,
        number: `INV-00${457 + state.invoices.length}`,
        businessDate: String(body.businessDate ?? state.me.today),
        customerId: (body.customerId as string) || null,
        paymentMethod: String(body.paymentMethod ?? "CASH"),
        buyerName: String(body.buyerName ?? "Walk-in"),
        buyerTin: String(body.buyerTin ?? ""),
        buyerAddress: String(body.buyerAddress ?? ""),
        taxTreatment: String(body.taxTreatment ?? "VATABLE"),
        isSeniorOrPwd: Boolean(body.isSeniorOrPwd),
        seniorPwdIdNumber: String(body.seniorPwdIdNumber ?? ""),
        discountCentavos: "0",
        scPwdDiscountCentavos: "0",
        grossCentavos: String(total),
        vatCentavos: String((total * 12n) / 112n),
        netCentavos: String(total - (total * 12n) / 112n),
        totalCentavos: String(total),
        note: String(body.note ?? ""),
        lines: [],
      };
      state.invoices.unshift(inv);
      return inv as T;
    }
    return { invoices: state.invoices } as T;
  }

  const saleMatch = path.match(/^\/api\/sales\/([^/]+)$/);
  if (saleMatch) {
    const inv = state.invoices.find((i) => i.id === saleMatch[1]) ?? state.invoices[0];
    return inv as T;
  }

  if (path === "/api/expenses") {
    if (method === "POST" && body) {
      const created: Expense = {
        id: `exp-${Date.now()}`,
        businessDate: String(body.businessDate ?? state.me.today),
        category: String(body.category ?? "Supplies"),
        payee: String(body.payee ?? ""),
        note: String(body.note ?? ""),
        amountCentavos: toCentavos(body.amount),
      };
      state.expenses.unshift(created);
      return created as T;
    }
    const total = state.expenses.reduce((s, e) => s + BigInt(e.amountCentavos), 0n);
    return { month: url.searchParams.get("month") ?? state.me.month, totalCentavos: String(total), expenses: state.expenses } as T;
  }

  const expDel = path.match(/^\/api\/expenses\/([^/]+)$/);
  if (expDel && method === "DELETE") {
    state.expenses = state.expenses.filter((e) => e.id !== expDel[1]);
    return { ok: true } as T;
  }

  if (path === "/api/suppliers") {
    if (method === "POST" && body) {
      const sup: SupplierDetail = {
        id: `sup-${Date.now()}`,
        name: String(body.name ?? "Supplier"),
        tin: String(body.tin ?? ""),
        notes: String(body.notes ?? ""),
        billsCentavos: "0",
        paymentsCentavos: "0",
        balanceCentavos: "0",
        bills: [],
        payments: [],
      };
      state.suppliers.unshift(sup);
      return sup as T;
    }
    const outstanding = state.suppliers.reduce((s, sup) => s + BigInt(sup.balanceCentavos), 0n);
    const list: SupplierSummary[] = state.suppliers;
    return { outstandingCentavos: String(outstanding), suppliers: list } as T;
  }

  const supMatch = path.match(/^\/api\/suppliers\/([^/]+)/);
  if (supMatch) {
    return (state.suppliers.find((s) => s.id === supMatch[1]) ?? state.suppliers[0]) as T;
  }

  if (path === "/api/items") {
    if (method === "POST" && body) {
      const item: CatalogItem = {
        id: `it-${Date.now()}`,
        name: String(body.name ?? "Item"),
        unit: String(body.unit ?? "pc"),
        priceCentavos: toCentavos(body.price),
        taxType: String(body.taxType ?? "VATABLE"),
        active: true,
      };
      state.items.unshift(item);
      return item as T;
    }
    return { items: state.items } as T;
  }

  if (path === "/api/fuel/tanks") {
    if (method === "POST" && body) {
      const prod = state.station.products.find((p) => p.id === body.productId);
      const tk: Tank = {
        id: `tk-${Date.now()}`,
        name: String(body.name ?? "Tank"),
        productId: String(body.productId ?? ""),
        productName: prod?.name,
        capacityCentilitres: toCentilitres(body.capacityLitres),
        bookCentilitres: "0",
        avgCostPerLitreCentavos: "5000",
        active: true,
      };
      state.tanks.push(tk);
      return tk as T;
    }
    return { tanks: state.tanks, products: state.station.products } as T;
  }

  if (path === "/api/fuel/deliveries") {
    if (method === "POST" && body) {
      const tk = state.tanks.find((t) => t.id === body.tankId);
      const del: FuelDelivery = {
        id: `del-${Date.now()}`,
        businessDate: String(body.businessDate ?? state.me.today),
        tankId: String(body.tankId ?? ""),
        tankName: tk?.name,
        productId: tk?.productId ?? "",
        productName: tk?.productName,
        invoiceReference: String(body.invoiceReference ?? ""),
        drLitresCentilitres: toCentilitres(body.drLitres),
        measuredLitresCentilitres: toCentilitres(body.measuredLitres),
        unitCostPerLitreCentavos: toCentavos(body.unitCostPerLitre),
        freightCentavos: toCentavos(body.freight),
        note: String(body.note ?? ""),
      };
      state.deliveries.unshift(del);
      return del as T;
    }
    return { deliveries: state.deliveries } as T;
  }

  if (path === "/api/fuel/dips") return { dips: state.dips } as T;

  if (path === "/api/shifts") return state.shifts as T;
  const shiftMatch = path.match(/^\/api\/shifts\/([^/]+)$/);
  if (shiftMatch) return (state.shifts.find((s) => s.id === shiftMatch[1]) ?? state.shifts[0]) as T;

  if (path === "/api/cash") {
    if (method === "POST" && body) {
      const rec: CashReconciliation = {
        id: `rec-${Date.now()}`,
        businessDate: String(body.businessDate ?? state.me.today),
        shiftName: String(body.shiftName ?? "Day"),
        cashier: String(body.cashier ?? "Cashier"),
        openingFloatCentavos: toCentavos(body.openingFloat),
        cashSalesCentavos: toCentavos(body.cashSales),
        countedCashCentavos: toCentavos(body.countedCash),
        overShortCentavos: String(
          BigInt(toCentavos(body.countedCash)) - BigInt(toCentavos(body.openingFloat)) - BigInt(toCentavos(body.cashSales)),
        ),
        note: String(body.note ?? ""),
      };
      state.reconciliations.unshift(rec);
      return rec as T;
    }
    return { reconciliations: state.reconciliations } as T;
  }

  if (path === "/api/reports/daily") {
    const daily: DailyReport = {
      date: url.searchParams.get("date") ?? state.me.today,
      shiftCount: state.shifts.length,
      salesCentavos: state.dashboard.todaySalesCentavos,
      cashCentavos: "4182000",
      cardCentavos: "1120000",
      creditCentavos: "1100000",
      overShortCentavos: state.dashboard.todayOverShortCentavos,
      products: state.monthlyProducts.slice(0, 3),
      expensesCentavos: state.dashboard.todayExpensesCentavos,
      expenses: state.expenses.slice(0, 2),
      shifts: state.shifts.map((s) => ({ id: s.id, name: s.name, salesCentavos: s.expectedCentavos })),
    };
    return daily as T;
  }

  if (path === "/api/reports/monthly") {
    const monthly: MonthlyReport = {
      month: url.searchParams.get("month") ?? state.me.month,
      shiftCount: 28,
      salesCentavos: state.dashboard.monthSalesCentavos,
      expensesCentavos: state.dashboard.monthExpensesCentavos,
      cashCentavos: "91400000",
      cardCentavos: "31200000",
      creditCentavos: "20200000",
      overShortCentavos: "-18000",
      products: state.monthlyProducts,
    };
    return monthly as T;
  }

  if (path === "/api/reports/vat") {
    const vat: VatReport = {
      month: url.searchParams.get("month") ?? state.me.month,
      vatRegistered: true,
      grossSalesCentavos: state.dashboard.monthSalesCentavos,
      netSalesCentavos: state.dashboard.monthNetSalesCentavos,
      outputVatCentavos: state.dashboard.monthOutputVatCentavos,
      rateLabel: "12%",
      note: "Prices are VAT-inclusive. Output VAT is 12/112 of gross sales, rounded to the centavo.",
    };
    return vat as T;
  }

  if (path === "/api/books/accounts") {
    const fuel = state.station.fuelModuleEnabled === true;
    const accounts: LedgerAccount[] = [
      ...CORE_CHART_OF_ACCOUNTS,
      ...(fuel ? FUEL_CHART_OF_ACCOUNTS : []),
    ].map((a) => {
      const code = String(a.code);
      return {
        code,
        name: a.name,
        type: a.type,
        normalBalance: a.normalBalance,
        classification: a.classification,
        balanceCentavos:
          code === "1010" || code === "1000"
            ? "16419000"
            : code === "1020" || code === "1030"
              ? "22214000"
              : code === "1100" || code === "1110"
                ? state.dashboard.receivablesCentavos
                : code === "2000" || code === "2010"
                  ? state.dashboard.payablesCentavos
                  : code === "2020"
                    ? state.dashboard.monthOutputVatCentavos
                    : code === "4000" || code === "4010"
                      ? state.dashboard.monthNetSalesCentavos
                      : "0",
      };
    });
    return { accounts } as T;
  }

  if (path === "/api/books/journal") return { entries: state.journals } as T;

  if (path === "/api/books/trial-balance") {
    const rows: TrialBalanceRow[] = [
      { code: "1010", name: "Cash on Hand", debitCentavos: "16419000", creditCentavos: "0" },
      { code: "1020", name: "Cash in Bank (BDO)", debitCentavos: "22214000", creditCentavos: "0" },
      { code: "1100", name: "Accounts Receivable", debitCentavos: state.dashboard.receivablesCentavos, creditCentavos: "0" },
      { code: "2010", name: "Accounts Payable", debitCentavos: "0", creditCentavos: state.dashboard.payablesCentavos },
      { code: "2110", name: "Output VAT Payable", debitCentavos: "0", creditCentavos: state.dashboard.monthOutputVatCentavos },
      { code: "4010", name: "Sales Revenue", debitCentavos: "0", creditCentavos: "15453000" },
    ];
    return { rows, totalDebitCentavos: "48253000", totalCreditCentavos: "48253000", balanced: true } as T;
  }

  if (path === "/api/books/income-statement") {
    const stmt: IncomeStatement = {
      period: state.me.month,
      revenue: { label: "Revenue", rows: [{ code: "4010", name: "Sales Revenue (net of VAT)", amountCentavos: state.dashboard.monthNetSalesCentavos }], totalCentavos: state.dashboard.monthNetSalesCentavos },
      expenses: { label: "Operating Expenses", rows: [{ code: "6000", name: "Crew Wages & Utilities", amountCentavos: state.dashboard.monthExpensesCentavos }], totalCentavos: state.dashboard.monthExpensesCentavos },
      netIncomeCentavos: String(BigInt(state.dashboard.monthNetSalesCentavos) - BigInt(state.dashboard.monthExpensesCentavos)),
    };
    return stmt as T;
  }

  if (path === "/api/books/balance-sheet") {
    const bs: BalanceSheet = {
      asOf: state.me.today,
      assets: { label: "Assets", rows: [{ code: "1010", name: "Cash & Bank", amountCentavos: "48291050" }, { code: "1100", name: "Receivables", amountCentavos: state.dashboard.receivablesCentavos }], totalCentavos: String(48291050n + BigInt(state.dashboard.receivablesCentavos)) },
      liabilities: { label: "Liabilities", rows: [{ code: "2010", name: "Payables", amountCentavos: state.dashboard.payablesCentavos }, { code: "2110", name: "Output VAT", amountCentavos: state.dashboard.monthOutputVatCentavos }], totalCentavos: String(BigInt(state.dashboard.payablesCentavos) + BigInt(state.dashboard.monthOutputVatCentavos)) },
      equity: { label: "Owner's Equity", rows: [{ code: "3010", name: "Owner's Capital & Retained Earnings", amountCentavos: "25111050" }], totalCentavos: "25111050" },
    };
    return bs as T;
  }

  if (path === "/api/assets") return { assets: state.assets } as T;
  if (path === "/api/payroll") return { entries: state.payroll } as T;
  if (path === "/api/books/tax-calendar") {
    const items: TaxCalendarItem[] = [
      { area: "BIR 2550Q", record: "Quarterly VAT Return", frequency: "Quarterly · 25th day after quarter", caution: "Match output VAT with SLS summary." },
      { area: "BIR 0619-E / 1601-EQ", record: "Expanded Withholding Tax", frequency: "Monthly / Quarterly", caution: "Attach BIR 2307 certificates from fleet accounts." },
      { area: "BIR 1701Q / 1702Q", record: "Quarterly Income Tax", frequency: "Quarterly", caution: "Reconcile income statement before filing." },
    ];
    return { items } as T;
  }

  return {} as T;
}
