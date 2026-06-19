export function formatPrice(price: number, includeCurrency = true): string {
    const formatted = price.toLocaleString("sr-RS", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

    return includeCurrency ? `${formatted} EUR` : formatted;
}