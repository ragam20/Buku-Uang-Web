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
  return <header className={cn("p-4 md:px-10 lg:px-20", className)} >
    <div className="flex items-center justify-between">
      <div className="flex items-center" onClick={() => {
        if (isLanding) {
          return
        }
        navigate(paths.landing.path)
      }}>
        <img src={bklogo} alt="app-logo" className="size-8" />
        <Typography as="span" variant="title-md">Buku Uang</Typography>
      </div>
      {isLanding &&
        <div className="flex gap-1">
          <Button variant={"link"} className="text-black" onClick={() => navigate(paths.auth.login.path)}>Login</Button>
          <Button className={"py-0"} onClick={() => navigate(paths.auth.register.path)}>Sign Up</Button>
        </div>
      }
    </div>
    <div className="size-[0.5px] w-full mt-4 bg-black/20" />
  </header >

}

