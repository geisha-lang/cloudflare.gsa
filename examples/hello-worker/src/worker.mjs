import wasmMod from "../build/hello_worker.wasm";
import * as glue from "../build/hello_worker.mjs";
import { createFetchHandler } from "../../../js/worker.mjs";

export default createFetchHandler(wasmMod, glue);
