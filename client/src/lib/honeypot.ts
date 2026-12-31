export function readHoneypot(): string {
  if (typeof document === "undefined") return "";
  const field = document.querySelector<HTMLInputElement>('input[name="company_website"]');
  return field?.value ?? "";
}
