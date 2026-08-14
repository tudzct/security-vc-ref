declare module 'bcrypt' {
  export function compare(data: string | Buffer, encrypted: string): Promise<boolean>;
}
