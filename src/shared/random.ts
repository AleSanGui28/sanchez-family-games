export const randomWord = () => crypto.getRandomValues(new Uint32Array(1))[0];

// Reject the partial bucket at the top of the uint32 range.
export function randomIndex(size: number, random = randomWord) {
  if (!Number.isSafeInteger(size) || size < 1 || size > 2 ** 32)
    throw new RangeError("Invalid sample size");
  const range = 2 ** 32,
    limit = range - (range % size);
  let value = random();
  while (value >= limit) value = random();
  return value % size;
}
