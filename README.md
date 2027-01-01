# k6 performance tests for Awesome LocalStack

[![k6](https://github.com/slawekradzyminski/k6-perf-ts/actions/workflows/push.yml/badge.svg?branch=main)](https://github.com/slawekradzyminski/k6-perf-ts/actions/workflows/push.yml)

[k6](https://grafana.com/docs/k6/latest/) tests in TypeScript for the shop in [awesome-localstack](https://github.com/slawekradzyminski/awesome-localstack). k6 runs `.ts` files directly (by default since v0.57), so there is no bundler and no build step.

## 1. Start the shop

```bash
git clone https://github.com/slawekradzyminski/awesome-localstack.git
cd awesome-localstack
docker compose -f lightweight-docker-compose.yml up -d --wait
```

The shop is now at <http://localhost:8081>. The tests register their own users, named `k6-…`. The lightweight profile keeps its data in memory, so recreating the stack removes them.

## 2. Run the tests

[Install k6](https://grafana.com/docs/k6/latest/set-up/install-k6/), then start with a quick check that runs every journey once:

```bash
k6 run -e WORKLOAD=smoke src/shopper-test.ts
```

The full load profile takes about 4 minutes:

```bash
k6 run src/shopper-test.ts
```

The browser test needs a Chromium-based browser:

```bash
k6 run src/browser-shopper-test.ts
```

Set `K6_BROWSER_HEADLESS=false` to watch it.

### With Docker, without installing k6

```bash
WORKLOAD=smoke docker compose run --build --rm k6
docker compose run --rm browser
```

The browser image starts Chromium without its sandbox, so use it only with sites you trust.

## Scenarios

| Script | What it does |
| --- | --- |
| [`shopper-test.ts`](src/shopper-test.ts) | Shoppers arrive at up to 1 per second: sign in, browse, add two products to the cart. Meanwhile, new users register |
| [`browser-shopper-test.ts`](src/browser-shopper-test.ts) | One shopper signs in, adds a product and opens the cart in Chromium. k6 also reports [Web Vitals](https://grafana.com/docs/k6/latest/using-k6-browser/metrics/) |

A run fails when any check fails. The load test also fails when the 95th percentile is above 2 s for all requests, or above 500 ms for adding to the cart.

| Variable | Default | Meaning |
| --- | --- | --- |
| `BASE_URL` | `http://localhost:8081` (Docker Compose: `http://host.docker.internal:8081`) | Address of the shop |
| `WORKLOAD` | `load` | `smoke` runs every journey once |

## Layout

- `src/*-test.ts`: entry points with the workload and thresholds
- `src/journeys`: what a user does
- `src/api`: one function per request, with its checks

Import local files with their full name, for example `'./config.ts'`, and use `import type` for types. k6 cannot import npm packages directly; only then do you need a [bundler](https://grafana.com/docs/k6/latest/using-k6/modules/#use-nodejs-modules).

## Type checking

k6 only strips the types, it does not check them. Node.js 24 is needed for the type check and for editor completion, not for running the tests:

```bash
npm ci
npm run typecheck
```

## License

[Apache 2.0](LICENSE). The project started from Grafana's archived [k6-template-typescript](https://github.com/grafana-cold-storage/k6-template-typescript).
