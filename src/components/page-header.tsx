import type { ReactNode } from "react";
import { Typography } from "./ui/typography";

type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
};

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return <header className="flex flex-col gap-4 @2xl:flex-row @2xl:items-start @2xl:justify-between">
    <div className="grid min-w-0 gap-2 wrap-anywhere">
      <Typography as="h1" variant="heading-lg">{title}</Typography>
      {description && <Typography variant="body-md" className="font-medium text-ink/75">{description}</Typography>}
    </div>
    {actions && <div className="flex shrink-0 flex-col gap-3 @sm:flex-row">{actions}</div>}
  </header>;
}
