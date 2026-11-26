/**
 * src/components/ui/input.tsx
 */
/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

import React from 'react';
import { cn } from '@utils';
import { colorForVariant, controlClasses, inputAccentClasses } from './variants';
import type { ControlVariant, UiSize } from './variants';

<<<<<<< HEAD
/** Applies control styles and forwards the input element ref.
=======
/**
 * Applies control styles and forwards the input element ref.
 *
>>>>>>> origin/development
 * @param className - Additional classes merged into the control styles.
 * @param size - Input height and spacing preset.
 * @param variant - Semantic control color and treatment.
 * @param type - Input behavior used to choose the style treatment.
 * @param attributes - Remaining native input attributes.
 * @param ref - Ref forwarded to the native input element.
<<<<<<< HEAD
 * @returns The configured native input.
 */
function renderInput(
=======
 *
 * @returns The configured native input.
 */
export const Input = React.forwardRef(function (
>>>>>>> origin/development
	{
		className,
		size,
		variant,
		type,
		...attributes
	}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> & {
		size?: UiSize;
		variant?: ControlVariant;
	},
	ref: React.ForwardedRef<HTMLInputElement>,
): React.ReactElement {
<<<<<<< HEAD
	const classes = type === 'hidden' ? className : type === 'checkbox' || type === 'radio' ? cn(inputAccentClasses[colorForVariant(variant)], className) : cn(controlClasses(variant, size), className);

	return <input ref={ref} type={type} className={classes} {...attributes} />;
}

export const Input = React.forwardRef(renderInput);
=======
	return (
		<input
			ref={ref}
			type={type}
			className={type === 'hidden' ? className : type === 'checkbox' || type === 'radio' ? cn(inputAccentClasses[colorForVariant(variant)], className) : cn(controlClasses(variant, size), className)}
			{...attributes}
		/>
	);
});
>>>>>>> origin/development
Input.displayName = 'Input';
