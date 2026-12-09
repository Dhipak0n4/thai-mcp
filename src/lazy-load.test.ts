import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { isAddressDbLoaded } from "./connectors/thai-address/data.js";
import { createServer } from "./server.js";

// Own file: node --test runs each file in its own process, so no other test can have loaded the DB.
test("address DB is not loaded by registration or by other connectors", async () => {
  for (const allow of ["thai-id-utils", undefined]) {
    const server = createServer(allow);
    const client = new Client({ name: "test", version: "0" });
    const [a, b] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(a), client.connect(b)]);
    await client.listTools();
    const r = await client.callTool({ name: "th_validate_id", arguments: { id: "1101700207030" } });
    assert.notEqual(r.isError, true);
    assert.equal(isAddressDbLoaded(), false);
  }
});
