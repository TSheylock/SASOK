import { describe, expect, it } from "vitest";
import { blocksLabel, snapsLabel } from "./i18n";

describe("plural labels", () => {
  it("uses Russian snapshot and block forms", () => {
    expect(snapsLabel("ru", 1)).toBe("1 снимок");
    expect(snapsLabel("ru", 2)).toBe("2 снимка");
    expect(snapsLabel("ru", 5)).toBe("5 снимков");
    expect(blocksLabel("ru", 1)).toBe("1 блок");
    expect(blocksLabel("ru", 2)).toBe("2 блока");
    expect(blocksLabel("ru", 5)).toBe("5 блоков");
  });
});
