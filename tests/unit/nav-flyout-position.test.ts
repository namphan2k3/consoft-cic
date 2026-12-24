import { describe, expect, it } from "vitest";
import {
  computeFlyoutPlacement,
  shouldAlignDropdownRight,
} from "@/components/layout/nav-flyout-position";

describe("nav-flyout-position", () => {
  it("keeps topOffset=0 and flipLeft=false when flyout fits comfortably", () => {
    const res = computeFlyoutPlacement({
      anchorTop: 150,
      anchorLeft: 260,
      anchorRight: 510,
      panelHeight: 220,
      panelWidth: 230,
      viewportHeight: 800,
      viewportWidth: 1280,
    });
    expect(res.topOffset).toBe(0);
    expect(res.flipLeft).toBe(false);
    expect(res.maxHeight).toBe(728);
  });

  it("shifts flyout upward when Bentley -> Utilities & Communication overflows bottom on 720px/768px viewport", () => {
    const res720 = computeFlyoutPlacement({
      anchorTop: 520,
      anchorLeft: 320,
      anchorRight: 570,
      panelHeight: 260,
      panelWidth: 240,
      viewportHeight: 720,
      viewportWidth: 1280,
    });
    expect(res720.topOffset).toBe(-72);
    expect(520 + res720.topOffset + 260).toBe(708);
    expect(520 + res720.topOffset).toBeGreaterThanOrEqual(60);

    const res768 = computeFlyoutPlacement({
      anchorTop: 560,
      anchorLeft: 320,
      anchorRight: 570,
      panelHeight: 260,
      panelWidth: 240,
      viewportHeight: 768,
      viewportWidth: 1366,
    });
    expect(560 + res768.topOffset + 260).toBe(756);
    expect(560 + res768.topOffset).toBeGreaterThanOrEqual(60);
  });

  it("clamps flyout below sticky navbar when panel exceeds viewport height", () => {
    const res = computeFlyoutPlacement({
      anchorTop: 400,
      anchorLeft: 200,
      anchorRight: 450,
      panelHeight: 900,
      panelWidth: 230,
      viewportHeight: 720,
      viewportWidth: 1280,
      minTop: 60,
      margin: 12,
    });
    expect(res.maxHeight).toBe(648);
    expect(400 + res.topOffset).toBe(60);
  });

  it("flips flyout left near right viewport edge and aligns Level-2 dropdown right", () => {
    const res = computeFlyoutPlacement({
      anchorTop: 200,
      anchorLeft: 900,
      anchorRight: 1150,
      panelHeight: 200,
      panelWidth: 230,
      viewportHeight: 720,
      viewportWidth: 1280,
    });
    expect(res.flipLeft).toBe(true);

    expect(
      shouldAlignDropdownRight({ anchorLeft: 1080, panelWidth: 250, viewportWidth: 1280 }),
    ).toBe(true);
    expect(
      shouldAlignDropdownRight({ anchorLeft: 300, panelWidth: 250, viewportWidth: 1280 }),
    ).toBe(false);
  });
});
