import bukuUangLogo from "../assets/book-header.svg";
import { cn } from "../lib/utils";
import { Typography } from "./ui/typography";

type AppTitleProps = {
  titleClassName?: string;
  icClassName?: string;
}
export const AppTitle = ({ titleClassName, icClassName }: AppTitleProps) => {
  return <div className="flex gap-2 items-center">
    <img src={bukuUangLogo} alt="Logo" className={cn("size-6", icClassName)} />
    <Typography as="span" variant="heading-sm" className={titleClassName}>Buku Uang</Typography>
  </div>
}
