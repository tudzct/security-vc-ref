import { Body, Controller, Get, HttpException, Put, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { ProfileService } from './profile.service';
@Controller('v1/account/profile')
export class ProfileController {
  constructor(private readonly profile:ProfileService,private readonly config:ConfigService){}
  private token(req:Request):string|undefined{const found=(req.headers.cookie??'').split(';').map(v=>v.trim()).filter(v=>v.startsWith('clicon_session='));return found.length===1?found[0].slice('clicon_session='.length):undefined;}
  private guard(req:Request,res:Response,write:boolean):void{res.setHeader('Cache-Control','no-store');if(Object.keys(req.query).length || (write && req.headers.origin && !this.config.getOrThrow<string[]>('app.corsOrigins').includes(req.headers.origin)))throw new HttpException({code:'VALIDATION_ERROR',message:'Please correct the highlighted fields.'},400);}
  private async safe<T>(action:Promise<T>):Promise<T>{try{return await action;}catch(error){if(error instanceof HttpException)throw error;const code=typeof error==='object' && error!==null && 'code' in error?error.code:undefined;if(typeof code==='string' && ['ECONNREFUSED','ECONNRESET','ETIMEDOUT','PROTOCOL_CONNECTION_LOST','ER_CON_COUNT_ERROR'].includes(code))throw new HttpException({code:'PROFILE_UNAVAILABLE',message:'Your profile is temporarily unavailable. Please try again later.'},503);throw error;}}
  @Get() async read(@Req() req:Request,@Res({passthrough:true}) res:Response):Promise<object>{this.guard(req,res,false);return {message:'Profile retrieved.',data:await this.safe(this.profile.read(this.token(req)))};}
  @Put() async update(@Req() req:Request,@Res({passthrough:true}) res:Response,@Body() body:unknown):Promise<object>{this.guard(req,res,true);return {message:'Profile updated.',data:await this.safe(this.profile.update(this.token(req),body))};}
}
