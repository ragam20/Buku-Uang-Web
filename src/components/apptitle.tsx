import bukuUangLogo from "../assets/book-header.svg";
import { cn } from "../lib/utils";

type AppTitleProps = {
  titleClassName?: string;
  icClassName?: string;
}
export const AppTitle = ({ titleClassName, icClassName }: AppTitleProps) => {
  return <div className="flex gap-2 items-center">
    <img src={bukuUangLogo} alt="Logo" className={cn("size-6", icClassName)} />
    <h1 className={cn("font-bold", titleClassName)}>Buku Uang</h1>
  </div>
}
