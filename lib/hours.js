/**
 * Mongoose returns Map fields as Maps even after .lean(), and React cannot
 * pass a Map from a server component to a client one. Everything that leaves
 * the data layer goes through here.
 */
export function plainHours(hours) {
  if (!hours) return {};
  const entries = hours instanceof Map ? [...hours.entries()] : Object.entries(hours);
  return Object.fromEntries(
    entries
      .filter(([, value]) => value?.open && value?.close)
      .map(([day, value]) => [day, { open: value.open, close: value.close }])
  );
}

export function hasHours(hours) {
  return Object.keys(plainHours(hours)).length > 0;
}
