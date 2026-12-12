# Life Energy: model and implementation plan

## Scope

Life Energy is a browser-only app that expresses spending in hours of life. The first release should have three user-visible jobs:

1. Set up an income-and-time profile and calculate a real hourly wage.
2. Convert a one-off price into hours and days.
3. Save recurring expenses and show their annual cost in money and life-hours, with an optional redirection projection.

Saved expenses are snapshots: each record stores the wage used when it was
created. The expense table shows both historical hours (the stable recorded
value) and current-wage hours (a live comparison using the current profile).
Past records therefore do not silently re-price when the profile changes.

The first release should not include accounts, a backend, payments, wearable integrations, health APIs, or financial advice. Health-related input is a self-reported productivity/capacity estimate, not a diagnosis.

## 1. Interrogation of the real-wage model

The proposed model is:

```text
w_real = (net pay - job costs)
         / (contracted hours + commute + preparation + work-attributable recovery)
```

This is a useful attention model, but it is not universally an hourly wage. It mixes cash accounting with time accounting and therefore needs explicit definitions at the input boundary.

### Where it can double-count or mislead

- **Low-capacity hours can overlap with job hours.** If someone reports 5 low-capacity hours that occur during an already-counted 40-hour work week, adding them to the denominator charges those hours twice. Recommendation: define the recovery input as additional weekly hours outside the job-and-commute schedule.
- **Decompression and low-capacity hours can overlap each other.** Counting both separately can charge the same recovery twice. Recommendation: merge them into one work-attributable recovery input, with help text explaining that it includes the non-overlapping total attributable to work.
- **Preparation may already be paid or included in contracted hours.** A nurse changing into uniform on-site, or a salaried employee doing pre-shift setup, may already have that time represented in paid hours. Recommendation: label preparation as unpaid, work-required time and default it to zero.
- **Commute cost and commute time may be counted inconsistently.** A bus fare belongs in job costs; fuel and parking may be partly personal. Recommendation: ask only for the incremental work commute cost and use round-trip commute time.
- **Net pay period and time period can drift.** Monthly pay divided by weekly hours gives a plausible-looking but wrong result unless the monthly-to-weekly conversion is explicit. Recommendation: normalize all income and costs to a common annual period, then derive weekly values.
- **Benefits and taxes can make “take-home pay” incomparable.** A salary with employer-paid insurance or a bonus may look worse than a cash-only job. Recommendation: use actual money received by default, with optional recurring non-cash compensation later.
- **Variable income is hidden by a single point estimate.** A freelancer's strong month can make a purchase look cheap. Recommendation: require an averaging window, defaulting to the last 3 months, and show the window in the UI.
- **Negative wages are mathematically valid but psychologically confusing.** If a worker takes home ₹20,000 and incurs ₹24,000 of monthly earning costs, the result is negative. The app should report it honestly, explain the cause, and avoid converting prices into misleading negative hours. Conversion should raise a typed `NonPositiveWageError` while the profile view still displays the negative wage.
- **A zero wage is not the same as a negative wage.** Equal pay and costs produce zero; conversion is undefined. Keep these states distinct for messaging and tests.
- **Annual projections can imply certainty.** Compounding a redirected expense assumes the amount is available, consistently redirected, and earns a stable rate. Label it as a scenario, not a forecast, and show nominal assumptions.

### Concrete failure cases

| Case | Inputs | Naive output | Problem and proposed behavior |
|---|---|---|---|
| Overlap | ₹40,000/month; 40 paid hours/week; 5 low-capacity hours occurring during work | Denominator becomes 45 hours | Double-counts time. Add 0 overlap hours, or explicitly add only outside-work capacity loss. |
| Commute double-count | ₹40,000/month; 40 hours; 10 commute hours/week; ₹5,000 commute cost/month | Wage falls for both time and money | This is valid only if both are incremental. Ask for round-trip time and incremental cost; explain both effects. |
| Unpaid recovery | ₹60,000/month; 40 hours; 20 hours of all evening rest labeled decompression | Very low wage | Counts ordinary life as work. Use work-attributable incremental recovery only. |
| Zero hours | ₹30,000/month; all time fields zero | `Infinity` or “∞ hours” | Raise `NoHoursWorkedError`; never return a non-finite number. |
| Negative wage | ₹20,000/month; ₹24,000/month job costs; 160 hours/month | −₹25/hour | Preserve and display −₹25/hour. Do not clamp; block price conversion with `NonPositiveWageError`. |
| Unit drift | ₹50,000/month; 40 contracted hours/week; 60 commute minutes/day, 5 days/week | Commute treated as 60 hours/week | Convert minutes/day to 5 hours/week at the boundary. |
| Period drift | ₹52,000/month divided by 40 hours/week | ₹325/hour | The numerator is monthly and denominator weekly. Normalize to annual or weekly before division. |
| Tiny wage | ₹100/month; 160 hours/month | A ₹2,400 purchase costs 3,840 hours | The arithmetic is correct but the UX is absurd. Show the negative/near-zero wage warning and avoid “days” claims that obscure the issue. |
| Variable income | ₹30,000, ₹60,000, ₹0 over three months; current month ₹60,000 | Uses ₹60,000 as stable income | Use the selected averaging window (₹30,000 average) and display it. |
| Percentage confusion | ₹5,000/month redirected for 10 years at “12” | 12,000% annual return if read literally | Accept rates as decimal fractions in code; parse `12%` as `0.12`, reject ambiguous bare values above 1. |

### Recommended model contract

Use an annual normalization internally. Work time uses exactly 52 weeks (364
days); this is an intentional approximation. Money periods annualize by period
count: weekly ×52, monthly ×12, quarterly ×4, and yearly ×1. These are
deliberately different bases: `project.ts` compounds monthly on top of the
annualized money result, while work-time calculations remain on the 52-week
basis. No calculation may mix the work-time basis with a 365-day year.

```text
annual_real_income = annual_net_income - annual_job_costs
annual_consumed_hours = annual_paid_hours
                       + annual_incremental_commute_hours
                       + annual_incremental_preparation_hours
                       + annual_work_attributable_recovery_hours
w_real = annual_real_income / annual_consumed_hours
```

Store money as integer paise. Store time as integer minutes at the input
boundary and normalize to integer minutes per 52-week year. Represent the
calculated wage as the rational pair `(annualRealIncomePaise,
annualConsumedMinutes)` rather than as a floating-point hourly number. Divide
only at the point of use. This preserves the exact numerator and denominator,
so converting a price to hours and back can round to the original price within
one paisa. A rounded hourly number would lose information before the round trip
and can fail that property test. All hours values returned by library functions
are unrounded; rounding happens only in the UI/display formatter.

## 2. Proposed `src/lib/` boundaries and APIs

The calculation layer must have no DOM imports. Only `storage.ts` may access browser storage. UI components must depend on these modules, never the reverse.

### `types.ts`

```ts
export type Paise = number & { readonly __brand: "Paise" };
export type Minutes = number & { readonly __brand: "Minutes" };
export type Hours = number & { readonly __brand: "Hours" };
export type Frequency = "weekly" | "monthly" | "quarterly" | "yearly";

export interface WageProfile {
  netIncome: Paise;
  incomePeriod: Frequency;
  contractedMinutesPerWeek: Minutes;
  commuteMinutesPerDay: Minutes;
  commuteDaysPerWeek: number;
  jobCosts: Paise;
  jobCostsPeriod: Frequency;
  preparationMinutesPerWeek: Minutes;
  // Includes decompression and low-capacity time, de-duplicated.
  recoveryMinutesPerWeek: Minutes;
  averagingMonths?: number;
}

export class InvalidAmountError extends Error {}
export class InvalidTimeError extends Error {}
export class NoHoursWorkedError extends Error {}
export class NonPositiveWageError extends Error {}
export class UnknownFrequencyError extends Error {}
export class InvalidRateError extends Error {}
export class StorageDataError extends Error {}
```

Branded types should be created through parsing functions rather than unchecked casts in UI code.

### `money.ts`

```ts
export function parseMoney(input: string): Paise;
export function formatMoney(value: Paise, currency?: "INR"): string;
export function addMoney(a: Paise, b: Paise): Paise;
export function multiplyMoney(value: Paise, factor: number): Paise;
export function compareMoney(a: Paise, b: Paise): -1 | 0 | 1;
```

`parseMoney` rejects empty, negative, malformed, and non-finite values. Decimal input rounds half-up to paise. No rupee float is stored.

### `wage.ts`

```ts
export interface WageResult {
  annualNetIncome: Paise;
  annualJobCosts: Paise;
  wage: WageRate;
  wageState: "positive" | "zero" | "negative";
}

export interface WageRate {
  annualRealIncomePaise: Paise;
  annualConsumedMinutes: Minutes;
}

export function calculateRealWage(profile: WageProfile): WageResult;
export function normalizeWeeklyMinutes(profile: WageProfile): Minutes;
export function normalizeAnnualIncome(
  amount: Paise,
  period: Frequency,
  averagingMonths?: number,
): Paise;
```

Raises `InvalidTimeError` for negative or inconsistent time inputs and `NoHoursWorkedError` when normalized consumed time is zero. It should not raise for a negative result; negative wages are represented in `WageResult` through `wageState: "negative"`. Zero wages use `wageState: "zero"` and remain distinct from negative wages.

### `convert.ts`

```ts
export interface ConversionResult {
  price: Paise;
  hours: number;
  daysAtWorkHours: number;
}

export function priceToHours(price: Paise, wage: WageRate, workdayHours: number): ConversionResult;
export function hoursToPrice(hours: number, wage: WageRate): Paise;
export function recurringAnnualHours(
  amount: Paise,
  frequency: Frequency,
  wage: WageRate,
): number;
```

The `priceToHours(price, wage, workdayHours)` signature requires the workday
length so its `daysAtWorkHours` result is defined. It raises
`InvalidAmountError` for negative prices, `InvalidTimeError` for negative hours
or invalid workday length, `NonPositiveWageError` for zero or negative wage,
and `UnknownFrequencyError` for unsupported frequency values.
`priceToHours(0, positiveWage, validWorkdayHours)` returns zero.

### `project.ts`

```ts
export interface ProjectionResult {
  contributionPaise: Paise;
  periods: number;
  annualRate: number;
  futureValuePaise: Paise;
  futureValueHours: number;
}

export function projectRedirection(params: {
  monthlyContribution: Paise;
  years: number;
  annualRate: number;
  wage: WageRate;
}): ProjectionResult;
```

Use monthly compounding and contributions at the end of each month. Raise `InvalidAmountError` for negative contributions, `InvalidRateError` for rates below 0 or above 1, `InvalidTimeError` for non-positive/non-finite years, and `NonPositiveWageError` for the hours conversion. Rate zero must reduce to simple accumulation.

### `storage.ts`

```ts
export interface StoredState {
  schemaVersion: 1;
  profile: WageProfile;
  expenses: SavedExpense[];
}

export interface SavedExpense {
  id: string;
  label: string;
  amount: Paise;
  frequency: Frequency;
  wageAtEntry: WageRate;
  createdAt: string;
}

export function loadState(): StoredState;
export function saveState(state: StoredState): void;
export function exportState(state: StoredState): string;
export function importState(serialized: string): StoredState;
```

`loadState()` returns a default profile and empty expense list when the store is
empty. It raises only `StorageDataError` when browser storage is unavailable or
the stored data is corrupt/invalid. `importState` raises the same error for
corrupt JSON, invalid imported values, or an unknown `schemaVersion`; it must
reject unknown versions rather than guessing or silently migrating them.
Imports must be validated before replacing current state. The `schemaVersion`
field is part of `StoredState` and exported JSON from the beginning.

### `expenses.ts` (recommended small boundary)

```ts
export function annualExpenseAmount(expense: SavedExpense): Paise;
export function annualExpenseHoursAtEntry(expense: SavedExpense): number;
export function annualExpenseHoursAtCurrentWage(expense: SavedExpense, wage: WageRate): number;
```

This keeps frequency rules out of UI components and lets recurring-expense behavior be tested independently from one-off conversion. The table must show both historical and current-wage annual hours; the former never changes when the profile changes, while the latter is explicitly labeled as a comparison.

## 3. Decisions required before implementation

| Decision | Recommendation | Reason |
|---|---|---|
| Income period | Support weekly, monthly, quarterly, yearly; default monthly | Covers salaried and irregular users without making the first form confusing. |
| Variable income | Use an explicit averaging window, default 3 months | Avoids presenting one unusually good month as a sustainable wage. |
| Annualization | Normalize all work-time and recurring-expense calculations to 52 weeks, or 364 days | Consistent and deterministic; this is an explicit approximation and must not be mixed with a 365-day basis. |
| Commute | Round-trip minutes multiplied by workdays per week; allow zero days | Prevents the common one-way/round-trip ambiguity. |
| Job costs | Support weekly, monthly, quarterly, and yearly incremental costs, separate from ordinary living costs | Keeps the numerator focused on costs required to earn income and prevents period drift. |
| Preparation and recovery | Count only unpaid, incremental, work-attributable time; merge decompression and low-capacity time into one de-duplicated recovery input | Avoids turning all personal routine and rest into labor and prevents the two recovery concepts from overlapping. |
| Negative wage | Display it honestly; block purchase conversion and explain why | Clamping to zero hides the result; negative “hours” are misleading. |
| Currency | INR first, integer paise internally, locale-aware formatting | Matches the initial audience and prevents floating-point money errors. |
| Rounding | Keep full precision in calculations; round displayed hours to 1 decimal and money to paise/rupees as appropriate | Balances trust and readability. |
| Workday length for “days” | Let the user set paid hours per workday, default 8 | A day is not universally 8 hours; hours remain the primary value. |
| Recurrence | Weekly, monthly, quarterly, yearly only in v1 | Clear semantics and a small test surface. |
| Projection rate | Default 0%; allow a clearly labeled nominal annual rate up to 100% | Makes the basic result assumption-free and prevents percentage confusion. |
| Projection semantics | End-of-month contributions, monthly compounding, no inflation or taxes in v1 | Deterministic and easy to explain; label it a scenario. |
| Storage | One versioned local-storage document with JSON export/import | No account or backend is needed, and users retain portability. |
| Privacy | No analytics, no external requests, no sensitive data beyond what the user enters | Financial and health-adjacent inputs should remain local by default. |
| Accessibility | Keyboard-first forms, visible labels, error text, adequate contrast, no color-only meaning | Required for a usable calculator and straightforward to test manually. |
| Testing | Unit tests for every lib function plus property-based conversion round trip | The math is the product; boundary and failure behavior matter more than UI snapshot volume. |

## Proposed implementation order

1. Agree on the model decisions above, especially overlap handling and annualization.
2. Implement and test `types.ts` and `money.ts`.
3. Implement and test `wage.ts`, including zero, negative, and unit-conversion cases.
4. Implement and test `convert.ts`, `expenses.ts`, and the round-trip property.
5. Implement and test `project.ts`.
6. Implement versioned `storage.ts` with corrupt-import and state-preservation tests.
7. Build the React forms and expense table against the stable library APIs.
8. Add accessibility checks, README instructions, CI, and an evidence log.

