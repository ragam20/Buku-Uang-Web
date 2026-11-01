import { useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Progress, ProgressLabel, ProgressValue } from "../components/ui/progress";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "../components/ui/sidebar";
import { Textarea } from "../components/ui/textarea";
import { AppSidebar } from "../components/appsidebar";
import { Calendar } from "../components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/popover";
import { PaginationControls } from "../components/pagination-controls";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Field, FieldDescription, FieldLabel } from "../components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "../components/ui/input-group";
import { EyeOffIcon, InfoIcon } from "lucide-react";
import { CalendarInput } from "../components/calendar-input";

function Preview() {
  const [dateValue, setDateValue] = useState<Date>()
  const [monthValue, setMonthValue] = useState<Date>()
  const [yearValue, setYearValue] = useState<Date>()

  return <SidebarProvider >
    <AppSidebar sidebarMenu={[
      {
        name: "Transaksi",
      },
      {
        name: "Akun",
      },
      {
        name: "Budget",
      },
      {
        name: "Kategori",
      },
      {
        name: "Analisis",
      },
    ]} />
    <SidebarInset className="max-w-full px-4 py-2">
      <SidebarTrigger />
      <main className="flex flex-col gap-4">
        <Button >Simpan Transaksi</Button>
        <Input placeholder={"input task"} />
        <Textarea placeholder={"description"} />
        <Progress value={56} className="w-full my-6">
          <ProgressLabel>Rp 10.500.000 / Rp 123.123.123</ProgressLabel>
          <ProgressValue />
        </Progress>
        <CardDemo />
        <MyCalendar />

        <PaginationDemo />

        <div className="flex w-full p-4 flex-col gap-4 bg-white">
          <CalendarInput variant="date" value={dateValue} onChange={setDateValue} />
          <CalendarInput variant="month" value={monthValue} onChange={setMonthValue} />
          <CalendarInput variant="year" value={yearValue} onChange={setYearValue} />
        </div>

        <div className="w-full bg-white p-4 flex flex-col gap-2">
          <SelectItemDemo />
          <InputDemo />
          <InputPsswordDemo />
        </div>

      </main>
    </SidebarInset>
  </SidebarProvider>
}

export function InputPsswordDemo() {
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="inline-end-input">Input</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id="inline-end-input"
          type="password"
          placeholder="Enter password"
        />
        <InputGroupAddon align="inline-end">
          <EyeOffIcon />
        </InputGroupAddon>
      </InputGroup>
      <FieldDescription>Icon positioned at the end.</FieldDescription>
    </Field>
  )
}


const InputDemo = () => {
  return (
    <Field>
      <FieldLabel htmlFor="input-group-url">Website URL</FieldLabel>
      <InputGroup>
        <InputGroupInput id="input-group-url" placeholder="example.com" />
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InfoIcon />
        </InputGroupAddon>
      </InputGroup>
    </Field>
  )
}

const SelectItemDemo = () => {
  const items = [
    { label: "Light", value: "light" },
    { label: "Dark", value: "dark" },
    { label: "System", value: "system" },
  ]
  return (
    <Select items={items}>
      <SelectTrigger className="w-45">
        <SelectValue placeholder="Theme" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

const PaginationDemo = () => {
  const [currentPage, setCurrentPage] = useState(1)

  return (
    <PaginationControls
      currentPage={currentPage}
      totalPages={10}
      onPageChange={setCurrentPage}
    />
  )
}

const MyCalendar = () => {
  return <Popover>
    <PopoverTrigger render={<Button variant="outline">Open Calendar</Button>} />
    <PopoverContent className="rounded-none border-2 border-solid border-ink shadow-[3px_3px_0px_var(--ink)]">
      <Calendar
        mode="single"
        onSelect={(date) => { }} />
    </PopoverContent>
  </Popover>
}

const CardDemo = () => {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Login to your account</CardTitle>
        <CardDescription>
          Enter your email below to login to your account
        </CardDescription>
        <CardAction>
          <Button variant="link">Sign Up</Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <form>
          <div className="flex flex-col gap-6">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
                <a
                  href="#"
                  className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                >
                  Forgot your password?
                </a>
              </div>
              <Input id="password" type="password" required />
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button type="submit" className="w-full">
          Login
        </Button>
        <Button variant="outline" className="w-full">
          Login with Google
        </Button>
      </CardFooter>
    </Card>
  )
}

export default Preview
