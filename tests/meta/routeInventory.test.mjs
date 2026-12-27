import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { project, run } from "./helpers/project.mjs";

const ROUTES = path.resolve("marketplace/production-grade-tests/skills/test-gap-audit/scripts/route-inventory.mjs");

describe("route-inventory", () => {
  it("finds routes in each supported framework and flags untested ones", () => {
    const dir = project({
      "src/app.js": `app.get("/orders/:id", h);\nordersRouter.post('/orders', h);\naxios.get("/not-a-route");`,
      "src/users.ts": `@Controller("users")\nclass U { @Delete(":id") rm() {} }`,
      "app/(shop)/api/cart/[id]/route.ts": "export async function PATCH() {}",
      "api.py": `@app.get("/items/{id}")\ndef a(): ...\n@bp.route("/login", methods=["POST"])\ndef b(): ...`,
      "tests/orders.test.js": "client.get(`/orders/${id}`); expect(1).toBe(1)",
    });
    const r = run(dir, ROUTES);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /GET \| \/orders\/:id \| src\/app\.js:1 \| tests\/orders\.test\.js/);
    assert.match(r.out, /POST \| \/orders \| src\/app\.js:2 \| NONE/);
    assert.match(r.out, /DELETE \| \/users\/:id \| src\/users\.ts:2 \| NONE/);
    assert.match(r.out, /PATCH \| \/api\/cart\/\[id\] \| .*route\.ts:1 \| NONE/);
    assert.match(r.out, /GET \| \/items\/\{id\} \| api\.py:1 \| NONE/);
    assert.match(r.out, /POST \| \/login \| api\.py:3 \| NONE/);
    assert.match(r.out, /6 routes, 5 never mentioned/);
  });
});
