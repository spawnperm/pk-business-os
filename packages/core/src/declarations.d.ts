// Type declarations for packages without @types/ installed
declare module 'bcrypt' {
  export function hash(password: string, salt: number): Promise<string>;
  export function hashSync(password: string, salt: number): string;
  export function compare(password: string, hash: string): Promise<boolean>;
  export function compareSync(password: string, hash: string): boolean;
  export function genSalt(rounds?: number): Promise<string>;
  export function genSaltSync(rounds?: number): string;
}

declare module 'passport-jwt' {
  import { Strategy } from 'passport';
  import { Request } from 'express';

  export interface JwtFromRequestFunction {
    (req: Request): string | null;
  }

  export namespace ExtractJwt {
    export function fromAuthHeaderAsBearerToken(): JwtFromRequestFunction;
  }

  export interface StrategyOptions {
    jwtFromRequest: JwtFromRequestFunction;
    secretOrKey: string;
    ignoreExpiration?: boolean;
    passReqToCallback?: boolean;
  }

  export class Strategy extends Strategy {
    constructor(options: StrategyOptions, verify: (payload: any, done: any) => void);
  }
}
