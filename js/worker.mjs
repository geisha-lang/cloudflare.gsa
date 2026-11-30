// Thin Cloudflare Workers ESM adapter for Geisha `--target wasm-gc` (and `--target js`).

export function createFetchHandler(wasmModuleOrGlue, maybeGlue, handlerName = "cf_fetch") {
  let glue = maybeGlue;
  if (maybeGlue && typeof maybeGlue.instantiateSync === "function") {
    maybeGlue.instantiateSync(wasmModuleOrGlue);
  } else {
    glue = wasmModuleOrGlue;
  }

  const fn = glue[handlerName];
  if (typeof fn !== "function") {
    throw new Error(`Geisha CF Worker handler '${handlerName}' is not exported`);
  }

  return {
    async fetch(request, _env, _ctx) {
      const url = new URL(request.url);
      const headersObj = Object.fromEntries(request.headers.entries());
      const body =
        request.method === "GET" || request.method === "HEAD"
          ? ""
          : await request.text();
      const wire = fn(
        request.method,
        url.pathname,
        url.search,
        JSON.stringify(headersObj),
        body
      );
      const res = JSON.parse(wire);
      return new Response(res.body ?? "", {
        status: res.status ?? 200,
        headers: res.headers ?? {},
      });
    },
  };
}
