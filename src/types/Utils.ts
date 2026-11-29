export type FixedArray<T, N extends number> = N extends N ? T[] & { length: N } : never;
