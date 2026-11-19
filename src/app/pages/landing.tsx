import { AppHeader } from "../../components/appheader"
import bkHeroLogo from "../../assets/book-hero.svg"
import { Button } from "../../components/ui/button"
import { Head } from "../../components/seo/head"
import { Typography } from "../../components/ui/typography"

export default function LandingPage() {
  const year = new Date().getFullYear()
  return <div className="flex flex-col min-w-4xs min-h-dvh">
    <Head title="The modern way to manage your money" description="Take control of your finances, track every expense, and make smarter decisions with your money." />

    <AppHeader />
    <main className="flex-1 px-4 md:px-10 lg:px-20">
      <div className="flex flex-col items-center p-4 md:flex-row md:flex-row-reverse md:justify-between md:gap-20 md:mt-20">
        <img src={bkHeroLogo} alt="hero-logo" className="size-40 md:size-60" />
        <div className="flex flex-col gap-4 items-center md:items-start">
          <Typography as="h1" variant="hero-heading" className="text-center md:text-left">The modern way to manage your money</Typography>
          <Typography variant="hero-body" className="text-center md:text-left">Take control of your finances, track every expense, and make smarter decisions with your money.</Typography>
          <Button className={"w-80"}>Get Started</Button>
        </div>
      </div>
    </main>
    <footer className="px-4 md:px-10 lg:px-20">
      <div className="w-full border-t border-black/20 py-4">
        <Typography variant="body-sm" className="text-center">Copyright (c) {year}  Agam. All Rights Reserved.</Typography>
      </div>
    </footer>
  </div>
}
