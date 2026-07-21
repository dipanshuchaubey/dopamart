FROM rust:1-slim-bookworm AS builder
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    libssl-dev pkg-config make && \
    rm -rf /var/lib/apt/lists/*

COPY Cargo.toml Cargo.lock ./
COPY server/ server/
COPY src-tauri/ src-tauri/

RUN cargo build --release -p dopamart-server && \
    cp target/release/dopamart-server /dopamart-server

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates libssl3 && \
    rm -rf /var/lib/apt/lists/*
COPY --from=builder /dopamart-server /usr/local/bin/dopamart-server
EXPOSE 3001
CMD ["dopamart-server"]
