import { describe, expect, it } from "vitest";
import {
  formatPhone,
  isValidPhone,
  normalizePhone,
  telHref,
  whatsappHref,
} from "@/lib/phone";

describe("normalizePhone", () => {
  it("keeps a clean 11-digit number", () => {
    expect(normalizePhone("01712345678")).toBe("01712345678");
  });

  it("accepts +880 and 880 prefixes", () => {
    expect(normalizePhone("+8801712345678")).toBe("01712345678");
    expect(normalizePhone("8801712345678")).toBe("01712345678");
  });

  it("strips spaces and dashes", () => {
    expect(normalizePhone("01712-345 678")).toBe("01712345678");
  });

  it("converts Bangla digits", () => {
    expect(normalizePhone("০১৭১২৩৪৫৬৭৮")).toBe("01712345678");
  });

  it("rejects invalid numbers", () => {
    expect(normalizePhone("0171234567")).toBeNull(); // too short
    expect(normalizePhone("01212345678")).toBeNull(); // bad operator digit
    expect(normalizePhone("abc")).toBeNull();
    expect(normalizePhone("")).toBeNull();
    expect(isValidPhone("123")).toBe(false);
  });
});

describe("phone links", () => {
  it("formats for display", () => {
    expect(formatPhone("01712345678")).toBe("01712-345678");
  });

  it("builds tel and WhatsApp links", () => {
    expect(telHref("01712345678")).toBe("tel:+8801712345678");
    expect(whatsappHref("01712345678")).toBe("https://wa.me/8801712345678");
  });
});
