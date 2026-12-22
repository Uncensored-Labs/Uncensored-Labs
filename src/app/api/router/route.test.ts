import { expect, it, vi } from "vitest";
import { POST } from "./route";
import { getCatalog } from "@/lib/server/catalog";
vi.mock("@/lib/server/catalog", () => ({ getCatalog: vi.fn() }));
const send = (body: string) => POST(new Request("https://example.org/api/router", { method: "POST", body }));

it.each(["{", '{"budgetUsdg":-1}', '{"mode":"invalid"}', JSON.stringify({prompt:"x".repeat(8001)})])(
  "rejects invalid input before catalog access %#", async body => {
    expect((await send(body)).status).toBe(400);
    expect(getCatalog).not.toHaveBeenCalled();
  },
);
it("keeps provider diagnostics private on failure", async () => {
  vi.mocked(getCatalog).mockRejectedValueOnce(new Error("private details"));
  const result = await send("{}");
  expect(result.status).toBe(503);
  expect(await result.json()).toEqual({error:"Routing unavailable"});
});
