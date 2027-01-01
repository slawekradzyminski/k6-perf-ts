FROM grafana/k6:2.4.0
WORKDIR /app
COPY src ./src
CMD ["run", "src/shopper-test.ts"]
