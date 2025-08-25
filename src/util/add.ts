/**
 * Prevent floating point imprecision.
 * 
 * @param a 
 * @param b 
 * @returns {number}
 */
export function addFloats(a: number, b: number): number {
    return (Math.round(a * 100) + Math.round(b * 100)) / 100;
}