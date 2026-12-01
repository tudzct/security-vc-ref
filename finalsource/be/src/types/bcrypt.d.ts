declare module 'bcrypt' {
  export function hash(value: string, saltOrRounds: number): Promise<string>;
  export function compare(value: string, encrypted: string): Promise<boolean>;
}
