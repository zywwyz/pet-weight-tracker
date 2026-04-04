export function compareIsoDateStrings(left: string, right: string) {
  if (left === right) {
    return 0;
  }

  return left < right ? -1 : 1;
}

export function roundToDecimalPlaces(value: number, places: number) {
  const factor = 10 ** places;

  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatWeight(weight: number) {
  return `${roundToDecimalPlaces(weight, 1).toFixed(1)} kg`;
}

export function formatWeightDelta(delta: number) {
  const roundedDelta = roundToDecimalPlaces(delta, 1);
  const prefix = roundedDelta > 0 ? "+" : "";

  return `${prefix}${roundedDelta.toFixed(1)} kg`;
}
