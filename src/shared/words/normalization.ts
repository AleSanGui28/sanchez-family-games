export function cleanWord(value: unknown): string {
  return String(value ?? "")
    .trim()
    .replace(/\s+/gu, " ");
}

export function normalizeWord(value: unknown): string {
  return (
    cleanWord(value)
      .toLocaleLowerCase("es")
      .normalize("NFD")
      // Keep the combining tilde so Spanish ñ remains distinct from n.
      .replace(/[\u0300-\u0302\u0304-\u036f]/gu, "")
      .normalize("NFC")
  );
}

export function validCategoryName(name: string): boolean {
  return (
    name.length >= 2 &&
    name.length <= 36 &&
    !["__proto__", "constructor", "prototype"].includes(name.toLowerCase())
  );
}
