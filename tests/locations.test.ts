import { describe, expect, it } from "vitest";
import { DISTRICTS, DIVISIONS, districtName, districtsOf } from "@/lib/data/bd-locations";

describe("bd-locations", () => {
  it("has all 64 districts with unique keys", () => {
    expect(DISTRICTS).toHaveLength(64);
    expect(new Set(DISTRICTS.map((d) => d.key)).size).toBe(64);
  });

  it("has 8 divisions with the expected sizes", () => {
    expect(DIVISIONS).toHaveLength(8);
    expect(districtsOf("Dhaka")).toHaveLength(13);
    expect(districtsOf("Chattogram")).toHaveLength(11);
    expect(districtsOf("Sylhet")).toHaveLength(4);
  });

  it("returns names in both languages", () => {
    expect(districtName("Dhaka", "bn")).toBe("ঢাকা");
    expect(districtName("Dhaka", "en")).toBe("Dhaka");
    expect(districtName("Unknown", "bn")).toBe("Unknown");
  });
});
