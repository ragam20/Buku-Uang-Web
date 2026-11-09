import { cn } from "cn";
import bklogo from "../assets/book-header.svg"
import { Button } from "./ui/button";

type AppHeaderProps = {
  className?: string
};
export const AppHeader = ({ className }: AppHeaderProps) => {
  return <header className={cn("p-4 md:px-10 lg:px-20", className)} >
    <div className="flex items-center justify-between">
      <div className="flex items-center">
        <img src={bklogo} alt="app-logo" className="size-8" />
        <h1 className="font-extrabold text-md sm:text-2xl md:text-3xl">Buku Uang</h1>
      </div>
      <div className="flex gap-1">
        <Button variant={"link"} className="text-black text-md sm:text-xl">Login</Button>
        <Button className={"py-0 text-md sm:text-xl"}>Sign Up</Button>
      </div>
    </div>
    <div className="size-[0.5px] w-full mt-4 bg-black/20" />
  </header >

}
