const queue = new Set<string>();
const state = { writing: false };

export const enqueue = (classes: string[]): void => {
  for (const cls of classes) queue.add(cls);
};

export const hasQueued = (): boolean => queue.size > 0;

export const drainQueue = (): string[] => {
  const drained = [...queue];
  queue.clear();
  return drained;
};

export const isWriting = (): boolean => state.writing;

export const setWriting = (value: boolean): void => {
  state.writing = value;
};
