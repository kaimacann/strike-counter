/**
 * src/lib/utils.ts
 * Provides class-name composition helpers for the interface.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// TYPES
import type { ClassValue } from 'clsx';

/**
 * Joins conditional class values and removes conflicting Tailwind utilities.
 *
 * @param inputs - Class strings or conditional class values.
 *
 * @returns A normalized class string.
 */
export function cn(...inputs: ClassValue[]): string {
	return twMerge(clsx(inputs));
}
