/**
 * src/lib/utils.ts
 */
/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

<<<<<<< HEAD
/** Joins conditional class values and removes conflicting Tailwind utilities.
 * @param inputs - Class strings or conditional class values.
=======
/**
 * Joins conditional class values and removes conflicting Tailwind utilities.
 *
 * @param inputs - Class strings or conditional class values.
 *
>>>>>>> origin/development
 * @returns A normalized class string.
 */
export function cn(...inputs: ClassValue[]): string {
	return twMerge(clsx(inputs));
}
