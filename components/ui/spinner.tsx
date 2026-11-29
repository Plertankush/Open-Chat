import { cn } from "@/lib/utils"
import { Icon } from "@/components/icons/icon";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Icon name="spinner" role="status" aria-label="Loading" className={cn("size-5 animate-spin", className)} {...props} />
  )
}

export { Spinner }
