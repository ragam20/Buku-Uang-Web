import { cn } from "cn";
import { Typography } from "./ui/typography";

type AppFooterProps = {
  className?: string;
};
export const AppFooter = ({ className }: AppFooterProps) => {
  const year = new Date().getFullYear()

  return <footer className={cn("px-4 md:px-10 lg:px-20", className)}>
    <div className="w-full border-t border-black/20 py-4">
      <Typography variant="body-sm" className="text-center">Copyright (c) {year}  Agam. All Rights Reserved.</Typography>
    </div>
  </footer>
}
