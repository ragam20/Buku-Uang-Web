import { CircleAlert } from "lucide-react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "cn";
import { Typography } from "@/components/ui/typography";

type WarningPopoverProps = {
  message: string;
  className?: string;
  contentClassName?: string;
};

export function WarningPopover({ message, className, contentClassName }: WarningPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            aria-label="Show warning"
            className={cn("inline-flex size-7 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-warning focus-visible:outline focus-visible:outline-ink focus-visible:outline-offset-2", className)}
          />
        }
      >
        <CircleAlert aria-hidden="true" className="size-5" />
      </PopoverTrigger>
      <PopoverContent className={cn("max-w-[calc(100vw-2rem)] p-3 text-ink", contentClassName)}>
        <Typography variant="body-sm" className="wrap-break-word whitespace-normal">{message}</Typography>
      </PopoverContent>
    </Popover>
  );
}
