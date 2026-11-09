import { AppHeader } from "../../components/appheader"
import bkHeroLogo from "../../assets/book-hero.svg"
import { Button } from "../../components/ui/button"
import { Head } from "../../components/seo/head"

export default function LandingPage() {
  const year = new Date().getFullYear()
  return <div className="flex flex-col min-w-4xs min-h-dvh">
    <Head title="The modern way to manage your money" description="Take control of your finances, track every expense, and make smarter decisions with your money." />

    <AppHeader />
    <main className="flex-1 px-4 md:px-10 lg:px-20">
      <div className="flex flex-col items-center p-4 md:flex-row md:flex-row-reverse md:justify-between md:gap-20 md:mt-20">
        <img src={bkHeroLogo} alt="hero-logo" className="size-40 md:size-60" />
        <div className="flex flex-col gap-4 items-center md:items-start">
          <h1 className="font-bold text-3xl text-center md:text-6xl md:text-left xl:text-8xl">The modern way to manage your money</h1>
          <p className="text-center text-md md:text-xl md:text-left">Take control of your finances, track every expense, and make smarter decisions with your money.</p>
          <Button className={"w-80"}>Get Started</Button>
        </div>
      </div>
    </main>
    <footer className="px-4 md:px-10 lg:px-20">
      <div className="w-full border-t border-black/20 py-4">
        <p className="text-center">Copyright (c) {year}  Agam. All Rights Reserved.</p>
      </div>
    </footer>
  </div>
}
