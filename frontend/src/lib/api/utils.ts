const clone = <T>(value: T): T => {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
};

export const apiDelay = <T>(data: T, ms = 350): Promise<T> =>
  new Promise((resolve) => {
    setTimeout(() => resolve(clone(data)), ms);
  });
