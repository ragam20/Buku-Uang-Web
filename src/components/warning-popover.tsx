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
      <PopoverContent className={cn("w-72 max-w-[calc(100vw-2rem)] rounded-none border-2 border-ink bg-white p-3 text-ink shadow-[3px_3px_0px_var(--ink)] ring-0", contentClassName)}>
        <Typography variant="body-sm" className="wrap-break-word whitespace-normal">{message}</Typography>
      </PopoverContent>
    </Popover>
  );
}
