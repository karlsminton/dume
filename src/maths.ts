
/**
 * Cos calculated using the four-term Taylor series
 * 
 * Could have used Math.cos but wanted to implement it manually
 * 
 * @param angle 
 * @returns 
 */
const cos = (angle: number): number => {
    return 1 - (angle ** 2 / 2) + (angle ** 4 / 24) - (angle ** 6 / 720);
}

/**
 * TODO rewrite properly
 * 
 * @param angle 
 * @returns 
 */
const sin = (angle: number): number => {
    return Math.sin(angle);
}

export { cos, sin };
