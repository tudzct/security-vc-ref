declare module 'bcrypt' {
  interface BcryptApi {
    compare(data: string | Buffer, encrypted: string): Promise<boolean>;
    hash(data: string | Buffer, saltOrRounds: string | number): Promise<string>;
  }

  const bcrypt: BcryptApi;
  export default bcrypt;
}
