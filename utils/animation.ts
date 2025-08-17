/**
 * Animation utility functions to handle transform values safely
 */

/**
 * Safely returns a numeric value for transforms, defaulting to fallback if NaN
 */
export const safeTransformValue = (value: any, fallback: number = 0): number => {
  // Handle SharedValue objects from Reanimated
  const numericValue = typeof value === 'object' && value !== null && 'value' in value ? value.value : value;
  
  // Convert to number and check if valid
  const parsed = Number(numericValue);
  return isNaN(parsed) || !isFinite(parsed) ? fallback : parsed;
};

/**
 * Safely returns a scale transform value, defaulting to 1 if invalid
 */
export const safeScaleValue = (value: number): number => {
  return safeTransformValue(value, 1);
};

/**
 * Safely returns a translate transform value, defaulting to 0 if invalid
 */
export const safeTranslateValue = (value: number): number => {
  return safeTransformValue(value, 0);
};

/**
 * Safely returns an opacity value, clamped between 0 and 1
 */
export const safeOpacityValue = (value: number): number => {
  const safeValue = safeTransformValue(value, 0);
  return Math.max(0, Math.min(1, safeValue));
};
