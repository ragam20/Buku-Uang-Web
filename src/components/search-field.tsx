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
  label?: string;
  value?: string;
  showSearchButton?: boolean;
  onChange?: (query: string) => void;
  onSearch?: (query: string) => void;
}
export const SearchField = ({
  className,
  label,
  value,
  showSearchButton = true,
  onChange,
  onSearch,
}: SearchFieldProps) => {
  const [q, setQ] = useState("")
  const query = value ?? q

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextQuery = e.target.value;
    setQ(nextQuery);
    onChange?.(nextQuery);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch?.(query);
  };

  return <form onSubmit={handleSubmit}>
    <InputGroup className={cn("rounded-none border-2 bg-white", className)}>
      <InputGroupInput
        value={query}
        onChange={handleChange}
        aria-label={label}
        placeholder={label ?? "Search..."}
      />
      {showSearchButton && (
        <InputGroupAddon align="inline-end" className="py-0">
          <SearchButton className="mr-3" type="submit">Search</SearchButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  </form>
} 
