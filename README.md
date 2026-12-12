# Life Energy

Life Energy is a browser-only calculator that expresses spending in hours of life. It uses take-home income minus incremental job costs divided by paid work, commute, preparation, and work-attributable recovery time.

`real hourly wage = (annual net income - annual job costs) / annual consumed minutes × 60`

Money is stored as integer paise. Income and costs annualize by period (weekly ×52, monthly ×12, quarterly ×4, yearly ×1); work time uses 52 weeks. The app keeps the wage as an exact numerator/denominator pair until conversion.

## Install and run

Requires Node 24.

```sh
npm ci
npm run dev
```

Run checks and build:

```sh
npm test
npm run typecheck
npm run lint
npm run build
```

Deploy the `dist/` output to any static host, including Vercel. There is no backend, account, analytics, or runtime network request.
