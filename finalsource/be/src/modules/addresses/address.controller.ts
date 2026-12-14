import { Body, Controller, Get, HttpException, Param, Put, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { AddressService } from './address.service';
@Controller('v1/account/addresses')
export class AddressController {
  constructor(private readonly addresses:AddressService, private readonly config:ConfigService) {}
  private session(req:Request):string|undefined { const parts=(req.headers.cookie??'').split(';').map(v=>v.trim()).filter(v=>v.startsWith('clicon_session=')); return parts.length===1?parts[0].slice('clicon_session='.length):undefined; }
  private validate(req:Request,res:Response,mutation:boolean):void { res.setHeader('Cache-Control','no-store'); if(Object.keys(req.query).length || (mutation && req.headers.origin && !this.config.getOrThrow<string[]>('app.corsOrigins').includes(req.headers.origin))) throw new HttpException({code:'VALIDATION_ERROR',message:'Please correct the highlighted fields.'},400); }
  @Get() async read(@Req() req:Request,@Res({passthrough:true}) res:Response):Promise<object> {this.validate(req,res,false);return {message:'Saved addresses retrieved.',data:await this.addresses.read(this.session(req))};}
  @Put(':type') async save(@Req() req:Request,@Res({passthrough:true}) res:Response,@Param('type') type:string,@Body() body:unknown):Promise<object> {this.validate(req,res,true); const data=await this.addresses.save(this.session(req),type,body);return {message:type==='billing'?'Billing address saved.':'Shipping address saved.',data};}
}
