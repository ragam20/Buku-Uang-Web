import { cn } from "cn";
import React, { useState } from "react";
import { Button } from "./ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "./ui/input-group";

const SearchButton = ({ className, ...props }: React.ComponentProps<typeof Button>) => (
  <Button
    {...props}
    variant="outline"
    size="xs"
    className={cn(
      "min-h-8 rounded-none border-2 border-ink bg-white px-3 py-1 text-ink shadow-[3px_3px_0px_var(--ink)] transition-none hover:translate-x-0 hover:translate-y-0 hover:bg-white hover:shadow-[3px_3px_0px_var(--ink)]",
      className,
    )}
  />
)

interface SearchFieldProps {
  className?: string;
  onChange?: (query: string) => void;
  onSearch?: (query: string) => void;
}
export const SearchField = ({ className, onChange, onSearch }: SearchFieldProps) => {
  const [q, setQ] = useState("")

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setQ(query);
    onChange?.(query);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch?.(q);
  };

  return <form onSubmit={handleSubmit}>
    <InputGroup className={cn("rounded-none border-2 bg-white text-lg", className)}>
      <InputGroupInput
        value={q}
        onChange={handleChange}
        placeholder="Search..."
      />
      <InputGroupAddon align="inline-end" className="py-0">
        <SearchButton className="mr-3" type="submit">Search</SearchButton>
      </InputGroupAddon>
    </InputGroup>
  </form>
} 
