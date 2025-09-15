import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// let debounceTimer: NodeJS.Timeout;

// export const handleDebounce = (
//   value: string,
//   delay: number,
//   callback: (value: string) => void
// ) => {
//   if (debounceTimer) clearTimeout(debounceTimer);

//   debounceTimer = setTimeout(() => {
//     callback(value);
//   }, delay);
// };
