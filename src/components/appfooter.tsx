import { cn } from "cn";
import { Typography } from "./ui/typography";

type AppFooterProps = {
  className?: string;
};
export const AppFooter = ({ className }: AppFooterProps) => {
  const year = new Date().getFullYear()

  return <footer className={cn("px-4 mx-auto w-full max-w-7xl md:px-6 lg:px-8", className)}>
    <div className="w-full border-t border-ink/20 py-4">
      <Typography variant="body-sm" className="text-center">Copyright (c) {year}  Agam. All Rights Reserved.</Typography>
    </div>
  </footer>
}
