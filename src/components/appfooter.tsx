import { cn } from "cn";

type AppFooterProps = {
  className?: string;
};
export const AppFooter = ({ className }: AppFooterProps) => {
  const year = new Date().getFullYear()

  return <footer className={cn("px-4 md:px-10 lg:px-20", className)}>
    <div className="w-full border-t border-black/20 py-4">
      <p className="text-center">Copyright (c) {year}  Agam. All Rights Reserved.</p>
    </div>
  </footer>
}
