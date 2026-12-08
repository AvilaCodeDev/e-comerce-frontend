const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

export function formatMxn(amount: number): string {
  return mxn.format(amount);
}
