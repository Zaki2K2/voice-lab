import { describe, expect, it } from "vitest";
import { STORE_VERSION, migrate } from "@/lib/migrate";

describe("progress store migration", () => {
  it("stamps an old store and keeps its data", () => expect(migrate({ A02_step: 3 })).toEqual({ A02_step: 3, __v: STORE_VERSION }));
  it("survives garbage", () => { expect(migrate(null)).toEqual({ __v: STORE_VERSION }); expect(migrate([1])).toEqual({ __v: STORE_VERSION }); });
  it("does not touch a newer store", () => expect(migrate({ __v: 99, x: 1 })).toEqual({ __v: 99, x: 1 }));
});
