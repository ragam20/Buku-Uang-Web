import { cn } from "cn";
import bklogo from "../assets/book-header.svg"
import { Button } from "./ui/button";
import { useNavigate } from "react-router";
import { paths } from "@/config/path";
import { Typography } from "./ui/typography";

type AppHeaderProps = {
  className?: string;
  isLanding?: boolean;
};
export const AppHeader = ({ className, isLanding = true }: AppHeaderProps) => {
  const navigate = useNavigate()
  return <header className={cn("p-4 mx-auto w-full max-w-7xl md:px-6 lg:px-8", className)} >
    <div className="flex items-center justify-between">
      <button type="button" disabled={isLanding} className="flex items-center gap-2 enabled:cursor-pointer" onClick={() => navigate(paths.landing.path)}>
        <img src={bklogo} alt="" className="size-8" />
        <Typography as="span" variant="title-md">Buku Uang</Typography>
      </button>
      {isLanding &&
        <div className="flex items-center gap-2">
          <Button variant="ghost" className="px-2" onClick={() => navigate(paths.auth.login.path)}>Login</Button>
          <Button className="px-3 sm:px-5" onClick={() => navigate(paths.auth.register.path)}>Sign Up</Button>
        </div>
      }
    </div>
    <div className="mt-4 h-0.5 w-full bg-ink" />
  </header>

}

