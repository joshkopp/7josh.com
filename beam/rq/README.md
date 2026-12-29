# rq.wasm

RaptorQ (RFC 6330) for Beam: a small WebAssembly module around the
[`raptorq`](https://crates.io/crates/raptorq) crate (Apache-2.0), with plain C-style exports
(no bindings generator). `beam.js` loads it as `/beam/rq.wasm`.

Build (Rust with the `wasm32-unknown-unknown` target):

    cargo build --release --target wasm32-unknown-unknown
    cp target/wasm32-unknown-unknown/release/beamrq.wasm ../rq.wasm

Packet id → source block and symbol: `sbn = id % Z`, `esi = id / Z`, where Z (blocks of at most
8192 symbols) depends only on the file length, so sender and receiver agree.
