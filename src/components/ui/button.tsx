import type { ButtonHTMLAttributes } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const buttonVariants = cva('inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21866d] disabled:pointer-events-none disabled:opacity-50', {
  variants: {
    variant: {
      default: 'bg-[#123d35] text-white hover:bg-[#1b594d] shadow-sm',
      secondary: 'bg-[#e9f1ed] text-[#123d35] hover:bg-[#dceae3]',
      outline: 'border border-[#dce5df] bg-white text-[#284c41] hover:bg-[#f4f8f5]',
      ghost: 'text-[#52665d] hover:bg-[#edf3ef] hover:text-[#123d35]',
      destructive: 'bg-[#fff0ed] text-[#b8493c] hover:bg-[#ffe2dc]',
    },
    size: { default: 'h-10 px-4 py-2', sm: 'h-9 rounded-lg px-3', lg: 'h-12 rounded-xl px-5', icon: 'h-10 w-10' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
})

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Component = asChild ? Slot : 'button'
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
