# cloudflare.sdr

Unofficial [Sidra](https://github.com/sidra-lang/sidra.sdr) bindings and runtime adapters for Cloudflare services.

> **Disclaimer**: This is an unofficial community package and is not affiliated with, sponsored by, or endorsed by Cloudflare, Inc.

## Modules

- `cloudflare.worker` (re-exported by `cloudflare`): HTTP `Method`, `Request`, `Response`, response builders (`text`, `ok`, `json`, `html`, `redirect`, `notFound`, `withHeader`), `reqHeader`, `jsonStr`, and `dispatchFetch` for `--target wasm-gc` and `--target js`.
- `js/worker.mjs`: Thin Cloudflare Workers ESM adapter (`createFetchHandler(wasmMod, glue)`) that instantiates a Sidra WasmGC module via `instantiateSync` and exposes `export default { fetch(request, env, ctx) }`.

## Quick Start (`--target wasm-gc`)

1. Add `cloudflare` to `sidra.toml`:

```toml
name = "my_worker"
version = "0.1.0"

[deps]
cloudflare = { git = "https://github.com/sidra-lang/cloudflare.sdr", version = "0.1.0" }

[target.wasm-gc]
exports = ["cf_fetch"]
owns_main = true
```

2. Write your handler in `src/main.sdr`:

```sidra
use cloudflare.worker.{Request, Response, Get, ok, notFound, dispatchFetch}

def handle(req: Request): Response = match (req.reqMethod, req.reqPath) {
    (Get, "/") -> ok("Hello from Sidra WasmGC!"),
    _ -> notFound("Not found"),
}

pub def cf_fetch(method: String, path: String, query: String, headersJson: String, body: String): String =
    dispatchFetch(method, path, query, headersJson, body, handle)
```

3. Wire the Cloudflare Workers entrypoint in `src/worker.mjs`:

```js
import wasmMod from "../build/my_worker.wasm";
import * as glue from "../build/my_worker.mjs";
import { createFetchHandler } from "./cf_worker_adapter.mjs"; // copy or import js/worker.mjs

export default createFetchHandler(wasmMod, glue);
```

4. Build and deploy:

```sh
sidra build --target wasm-gc
npx wrangler deploy
```

See [`examples/hello-worker`](examples/hello-worker) for a complete runnable project.

## Verification

```sh
sidra check
sidra doc cloudflare
sidra test
```
