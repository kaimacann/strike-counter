/**
 * src/components/ui/button.tsx
 * Provides styled button variants for the application interface.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { cn } from '@utils';
import { normActionSize, normalizeActionVariant } from './variants';

// COMPONENTS
import React from 'react';
import { Slot } from '@radix-ui/react-slot';

// DATA
import { ACTION_CLASSES, BUTTON_VARIANTS } from './variants';

// TYPES
import type { ActionVariant, LegacyButtonSize, LegacyButtonVariant, UiSize } from './variants';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Builds the button element while forwarding its DOM ref and native attributes.
 *
 * @param className - Additional classes merged into the action treatment.
 * @param variant - Current or compatibility action style.
 * @param size - Current or compatibility control size.
 * @param asChild - Whether Radix Slot should render the child element.
 * @param attributes - Remaining native button attributes.
 * @param ref - Ref forwarded to the rendered button or slotted child.
 *
 * @returns The configured button element.
 */
export const Button = React.forwardRef(function (
	{
		className,
		variant,
		size,
		asChild,
		...attrs
	}: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'size'> & {
		variant?: ActionVariant | LegacyButtonVariant;
		size?: UiSize | LegacyButtonSize;
		asChild?: boolean;
	},
	ref: React.ForwardedRef<HTMLButtonElement>,
): React.ReactElement {
	// hygiene-ignore single-use -- JSX requires a capitalized binding for the selected component.
	const Component = asChild ? Slot : 'button';
	const normVar = normalizeActionVariant(variant);
	return (
		<Component
			ref={ref}
			className={cn(
				size === 'link'
					? cn(
							'inline-flex items-center justify-center gap-2 rounded-md border-0 bg-transparent p-0 font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50',
							ACTION_CLASSES[normVar],
						)
					: cn(
							BUTTON_VARIANTS({
								variant: normVar,
								size: normActionSize(size),
							}),
							size === 'icon' && 'size-10 p-0',
						),
				className,
			)}
			{...attrs}
		/>
	);
});
Button.displayName = 'Button';
