export interface FlyoutPlacementInput {
  anchorTop: number;
  anchorLeft: number;
  anchorRight: number;
  panelHeight: number;
  panelWidth: number;
  viewportHeight: number;
  viewportWidth: number;
  /** Keep flyout below the sticky navbar (`h-[52px]` + small gap). */
  minTop?: number;
  /** Minimum breathing room from viewport bottom/right edges. */
  margin?: number;
}

export interface FlyoutPlacement {
  topOffset: number;
  flipLeft: boolean;
  maxHeight: number;
}

export function computeFlyoutPlacement({
  anchorTop,
  anchorLeft,
  anchorRight,
  panelHeight,
  panelWidth,
  viewportHeight,
  viewportWidth,
  minTop = 60,
  margin = 12,
}: FlyoutPlacementInput): FlyoutPlacement {
  const maxHeight = Math.max(160, Math.floor(viewportHeight - minTop - margin));
  const effectiveHeight = Math.min(Math.max(0, panelHeight), maxHeight);
  const bottomLimit = viewportHeight - margin;

  let topOffset = 0;
  if (anchorTop + effectiveHeight > bottomLimit) {
    const overflow = anchorTop + effectiveHeight - bottomLimit;
    const maxShiftUp = Math.max(0, anchorTop - minTop);
    topOffset = -Math.round(Math.min(overflow, maxShiftUp));
  }

  const flipLeft =
    anchorRight + panelWidth > viewportWidth - margin &&
    anchorLeft - panelWidth >= margin;

  return { topOffset, flipLeft, maxHeight };
}

export function shouldAlignDropdownRight({
  anchorLeft,
  panelWidth,
  viewportWidth,
  margin = 12,
}: {
  anchorLeft: number;
  panelWidth: number;
  viewportWidth: number;
  margin?: number;
}): boolean {
  return anchorLeft + panelWidth > viewportWidth - margin;
}
