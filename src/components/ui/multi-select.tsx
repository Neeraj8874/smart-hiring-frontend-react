"use client";

import * as React from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";

export interface MultiSelectOption {
  label: string;
  value: string;
  key?: string;
}

interface MultiSelectProps {
  options: MultiSelectOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  loading?: boolean;
  error?: boolean;
  className?: string;
  disabled?: boolean;
}

export function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = "Select items...",
  loading = false,
  error = false,
  className,
  disabled = false,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);
  

  const handleUnselect = (item: string) => {
    onChange(selected.filter((i) => i !== item));
  };

  const handleSelect = (currentValue: string) => {
    if (selected.includes(currentValue)) {
      onChange(selected.filter((item) => item !== currentValue));
    } else {
      onChange([...selected, currentValue]);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full justify-between h-10 px-3 text-sm border-gray-200 focus:border-[#0d9488] focus:ring-[#0d9488] hover:bg-gray-50",
            error && "border-red-500",
            className
          )}
          disabled={disabled}
        >
          {loading ? (
            "Loading..."
          ) : selected.length > 0 ? (
            <div className="flex gap-1 flex-wrap">
              {selected.slice(0, 2).map((item) => {
                const option = options.find((opt) => opt.value === item);
                return (
                  <Badge
                    variant="secondary"
                    key={item}
                    className="mr-1 mb-1 bg-[#0d9488] text-white text-xs px-2 py-0.5"
                  >
                    {option?.label || item}
                    <button
                      className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleUnselect(item);
                        }
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={() => handleUnselect(item)}
                    >
                      <X className="h-3 w-3 text-white hover:text-red-200" />
                    </button>
                  </Badge>
                );
              })}
              {selected.length > 2 && (
                <Badge variant="secondary" className="mr-1 mb-1 bg-gray-500 text-white text-xs px-2 py-0.5">
                  +{selected.length - 2} more
                </Badge>
              )}
            </div>
          ) : (
            placeholder
          )}
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Search..." className="h-10" />
          <CommandEmpty>No items found.</CommandEmpty>
          <CommandGroup className="max-h-60 overflow-auto">
            {loading ? (
              <CommandItem disabled className="py-3">
                <span className="text-sm text-gray-500">Loading options...</span>
              </CommandItem>
            ) : error ? (
              <CommandItem disabled className="py-3">
                <span className="text-sm text-red-500">Error loading options</span>
              </CommandItem>
            ) : options && options.length > 0 ? (
              options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  onSelect={() => handleSelect(option.value)}
                  className="py-3 cursor-pointer hover:bg-gray-50"
                >
                  <Check
                    className={cn(
                      "mr-3 h-4 w-4",
                      selected.includes(option.value) ? "opacity-100 text-[#0d9488]" : "opacity-0"
                    )}
                  />
                  <span className="text-sm font-medium">{option.label}</span>
                  {option.key && (
                    <span className="text-xs text-gray-400 ml-2">({option.key})</span>
                  )}
                </CommandItem>
              ))
            ) : (
              <CommandItem disabled className="py-3">
                <span className="text-sm text-gray-500">No options available</span>
              </CommandItem>
            )}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
