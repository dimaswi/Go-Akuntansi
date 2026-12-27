import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-[5px] border border-[var(--line-strong)] bg-[var(--canvas)] px-2.5 py-2 text-[12.5px] text-[var(--ink)] placeholder:text-[var(--ink-3)] shadow-none outline-none transition-colors focus-visible:border-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-55",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
