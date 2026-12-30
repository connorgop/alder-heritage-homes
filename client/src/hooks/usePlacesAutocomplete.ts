/* ============================================================
   usePlacesAutocomplete — address suggestions via the site API.
   Lookups are cached and rate-limited on the server. A failed
   lookup is not retried automatically.
   ============================================================ */
import { useEffect, useRef, useCallback } from "react";

interface UsePlacesAutocompleteOptions {
  onSelect: (address: string) => void;
  biasCenter?: google.maps.LatLngLiteral;
  biasRadius?: number;
  country?: string;
}

export function usePlacesAutocomplete({ onSelect }: UsePlacesAutocompleteOptions) {
  const inputRef = useRef<HTMLInputElement>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const timerRef = useRef<number | null>(null);

  const lookup = useCallback(async (value: string) => {
    const query = value.trim();
    if (query.length < 3) return;
    try {
      const response = await fetch(`/api/places/autocomplete?input=${encodeURIComponent(query)}`);
      if (!response.ok) return;
      const data = await response.json() as { predictions?: { description: string }[] };
      const first = data.predictions?.[0]?.description;
      if (first && inputRef.current && inputRef.current.value.trim() === query) {
        onSelectRef.current(first);
      }
    } catch {
      // One failed lookup stays failed. The visitor can type the address.
    }
  }, []);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;

    const handleInput = () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        void lookup(input.value);
      }, 400);
    };

    input.addEventListener("input", handleInput);
    return () => {
      input.removeEventListener("input", handleInput);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [lookup]);

  return { inputRef };
}
