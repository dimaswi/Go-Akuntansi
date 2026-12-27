import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-[4px] border border-transparent px-1.5 py-0.5 font-mono text-[10.5px] font-medium tracking-tight whitespace-nowrap transition-colors focus-visible:border-[var(--wa)] [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-[var(--wa-tint)] text-[var(--wa)] border-[var(--wa)]/20",
        secondary:
          "bg-[var(--rail)] text-[var(--ink-2)] border-[var(--line)]",
        destructive:
          "bg-[var(--danger-tint)] text-[var(--danger)] border-[var(--danger)]/20",
        outline:
          "border-[var(--line-strong)] text-[var(--ink-2)] bg-[var(--canvas)]",
        ghost:
          "hover:bg-[var(--hover)] hover:text-[var(--ink)]",
        link: "text-[var(--wa)] underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
