declare var process: { env: Record<string, string | undefined> };

declare module 'node:test' {
  export function describe(name: string, fn: () => void): void;
  export function it(name: string, fn: (ctx?: any) => void | Promise<void>): void;
  export function before(fn: () => void | Promise<void>): void;
  export function after(fn: () => void | Promise<void>): void;
}

declare module 'node:assert/strict' {
  const assert: {
    equal(actual: any, expected: any, message?: string): void;
    ok(value: any, message?: string): void;
    rejects(fn: (() => Promise<any>) | Promise<any>, error?: any): Promise<void>;
    deepEqual(actual: any, expected: any, message?: string): void;
  };
  export default assert;
  export = assert;
}
