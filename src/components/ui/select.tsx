/**
 * src/components/ui/select.tsx
 * Provides styled Radix Select components for the application interface.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { cn } from '@utils';
import { controlClasses, surfaceClasses } from './variants';

// COMPONENTS
import React from 'react';
import * as Primitive from '@radix-ui/react-select';

// TYPES
import type { ControlVariant, SurfaceVariant, UiSize } from './variants';

/*//////////////////////////////////////////////////
CONFIG
//////////////////////////////////////////////////*/

export const Select = Primitive.Root;

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders the trigger button and forwards remaining Radix trigger attrs.
 *
 * @param className - Additional classes merged into the trigger.
 * @param children - Trigger content such as the selected value and icon.
 * @param variant - Visual control treatment.
 * @param size - Trigger height and spacing preset.
 * @param attrs - Remaining Radix trigger attrs.
 *
 * @returns The styled select trigger.
 */
export function SelectTrigger({
	className,
	children,
	variant,
	size,
	...attrs
}: Omit<React.ComponentProps<typeof Primitive.Trigger>, 'size'> & {
	variant?: ControlVariant;
	size?: UiSize;
}): React.JSX.Element {
	return (
		<Primitive.Trigger className={cn(controlClasses(variant, size), 'inline-flex items-center justify-between gap-3', className)} {...attrs}>
			{children}
		</Primitive.Trigger>
	);
}
export const SelectValue = Primitive.Value;

/**
 * Renders the portalled options surface with the selected palette treatment.
 *
 * @param className - Additional classes merged into the options surface.
 * @param children - Option and separator elements.
 * @param variant - Surface color and treatment.
 * @param attrs - Remaining Radix content attrs.
 *
 * @returns The portalled select options surface.
 */
export function SelectContent({
	className,
	children,
	variant,
	...attrs
}: Omit<React.ComponentProps<typeof Primitive.Content>, 'variant'> & {
	variant?: SurfaceVariant;
}): React.JSX.Element {
	return (
		<Primitive.Portal>
			<Primitive.Content className={cn('z-[110] min-w-32 overflow-hidden p-1 shadow-lg', surfaceClasses(variant), className)} position='popper' {...attrs}>
				<Primitive.Viewport>{children}</Primitive.Viewport>
			</Primitive.Content>
		</Primitive.Portal>
	);
}
/**
 * Renders one keyboard-navigable option in the select list.
 *
 * @param className - Additional classes merged into the option.
 * @param children - Label displayed for the option.
 * @param attrs - Remaining Radix item attrs.
 *
 * @returns The styled select item.
 */
export function SelectItem({ className, children, ...attrs }: React.ComponentProps<typeof Primitive.Item>): React.JSX.Element {
	return (
		<Primitive.Item
			className={cn(
				'relative flex cursor-default select-none items-center rounded px-2 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-slate-100',
				className,
			)}
			{...attrs}
		>
			<Primitive.ItemText>{children}</Primitive.ItemText>
		</Primitive.Item>
	);
}
// hygiene-ignore single-use -- Exported separator remains available to select consumers.
/**
 * Separates groups of options inside the select content.
 *
 * @returns A horizontal Radix separator.
 */
export function SelectSeparator(): React.JSX.Element {
	return <Primitive.Separator className='my-1 h-px bg-slate-200' />;
}
