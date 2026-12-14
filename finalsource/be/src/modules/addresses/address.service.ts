import { HttpException, Injectable } from '@nestjs/common';
import { isEmail } from 'class-validator';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { LoginService } from '../auth/login.service';

type Address={firstName:string;lastName:string;company:string|null;addressLine:string;countryCode:string;regionCode:string;cityCode:string;postalCode:string;email:string;phone:string};
type Kind='billing'|'shipping';
type Stored={type:Kind;revision:string|number;first_name:string;last_name:string;company:string|null;address_line:string;country_code:string;region_code:string;city_code:string;postal_code:string;email:string;phone:string};
const keys=['firstName','lastName','company','addressLine','countryCode','regionCode','cityCode','postalCode','email','phone'];
const record=(v:unknown):v is Record<string,unknown>=>typeof v==='object' && v!==null && !Array.isArray(v);
const exact=(v:Record<string,unknown>,k:string[])=>Object.keys(v).length===k.length && k.every(x=>Object.hasOwn(v,x));
const error=(status:number,code:string,message:string,errors?:Record<string,string[]>):never=>{throw new HttpException({code,message,...(errors?{errors}:{})},status);};
const bad=(errors?:Record<string,string[]>):never=>error(400,'VALIDATION_ERROR','Please correct the highlighted fields.',errors);
const unavailable=():never=>error(503,'ADDRESS_SERVICE_UNAVAILABLE','Saved addresses are temporarily unavailable. Please try again later.');
function parse(body:unknown):{expectedRevision:number;address:Address}{
 if(!record(body)||!exact(body,['expectedRevision','address'])||!record(body.address)||!exact(body.address,keys))return bad();
 const a=body.address,e:Record<string,string[]>={};
 if(!Number.isSafeInteger(body.expectedRevision)||Number(body.expectedRevision)<0)e.expectedRevision=['Enter a nonnegative revision.'];
 function text(k:'firstName'|'lastName'|'addressLine',max:number):string{const v=typeof a[k]==='string'?a[k].trim():'';if([...v].length<1||[...v].length>max)e['address.'+k]=[`Enter 1 to ${max} characters.`];return v;}
 const firstName=text('firstName',100),lastName=text('lastName',100),addressLine=text('addressLine',200);
 let company:string|null=null;if(a.company!==null){if(typeof a.company!=='string')e['address.company']=['Enter a valid company name.'];else {company=a.company.trim()||null;if(company&&[...company].length>100)e['address.company']=['Enter at most 100 characters.'];}}
 function location(k:'countryCode'|'regionCode'|'cityCode'):string{const v=typeof a[k]==='string'?a[k]:'';if(!/^[A-Z_]{1,40}$/.test(v))e['address.'+k]=['Select a valid location.'];return v;}
 const countryCode=location('countryCode'),regionCode=location('regionCode'),cityCode=location('cityCode');
 const postalCode=typeof a.postalCode==='string'?a.postalCode:'';if(!/^[0-9]{5}$/.test(postalCode))e['address.postalCode']=['Postal code must contain exactly five digits.'];
 const email=typeof a.email==='string'?a.email.trim().toLowerCase():'';if(email.length>254||!isEmail(email))e['address.email']=['Enter a valid email address.'];
 const phone=typeof a.phone==='string'?a.phone:'';if(!/^\+[1-9][0-9]{7,14}$/.test(phone))e['address.phone']=['Enter a valid international phone number.'];
 if(Object.keys(e).length)return bad(e);
 if(countryCode!=='US'||regionCode!=='CA'||!['SAN_FRANCISCO','LOS_ANGELES'].includes(cityCode))return error(422,'ADDRESS_LOCATION_UNSUPPORTED','This location is outside the supported address area.');
 return {expectedRevision:Number(body.expectedRevision),address:{firstName,lastName,company,addressLine,countryCode,regionCode,cityCode,postalCode,email,phone}};
}
function slot(r?:Stored):{revision:number;address:Address|null}{return r?{revision:Number(r.revision),address:{firstName:r.first_name,lastName:r.last_name,company:r.company,addressLine:r.address_line,countryCode:r.country_code,regionCode:r.region_code,cityCode:r.city_code,postalCode:r.postal_code,email:r.email,phone:r.phone}}:{revision:0,address:null};}
const columns='type,revision,first_name,last_name,company,address_line,country_code,region_code,city_code,postal_code,email,phone';
@Injectable()
export class AddressService {
 constructor(private readonly db:DataSource,private readonly sessions:LoginService){}
 private async owner(token:string|undefined):Promise<string>{try{return (await this.sessions.session(token)).user.id;}catch(e){if(e instanceof HttpException&&e.getStatus()===401)return error(401,'UNAUTHENTICATED','You must sign in to continue.');throw e;}}
 private async safe<T>(fn:()=>Promise<T>):Promise<T>{try{return await fn();}catch(e){if(e instanceof HttpException)throw e;const cause=record(e)&&record(e.driverError)?e.driverError:e;const code=record(cause)?cause.code:undefined;if(typeof code==='string'&&['ECONNREFUSED','ECONNRESET','ETIMEDOUT','EAI_AGAIN','PROTOCOL_CONNECTION_LOST','ER_CON_COUNT_ERROR'].includes(code))return unavailable();throw e;}}
 async read(token:string|undefined):Promise<object>{return this.safe(async()=>{const user=await this.owner(token);const rows=await this.db.query<Stored[]>(`SELECT ${columns} FROM account_addresses WHERE user_id=?`,[user]);return {billing:slot(rows.find(r=>r.type==='billing')),shipping:slot(rows.find(r=>r.type==='shipping'))};});}
 async save(token:string|undefined,type:string,body:unknown):Promise<object>{return this.safe(async()=>{const user=await this.owner(token);if(type!=='billing'&&type!=='shipping')return bad();const v=parse(body);return this.db.transaction(async m=>{
 const accounts=await m.query<{id:string}[]>('SELECT id FROM users WHERE id=? AND status=? AND email_verified_at IS NOT NULL FOR UPDATE',[user,'ACTIVE']);if(!accounts.length)return error(401,'UNAUTHENTICATED','You must sign in to continue.');
 const rows=await m.query<Stored[]>(`SELECT ${columns} FROM account_addresses WHERE user_id=? AND type=? FOR UPDATE`,[user,type]);const current=slot(rows[0]);if(current.revision!==v.expectedRevision)return error(409,'ADDRESS_CHANGED','This address changed elsewhere. Reload it before saving again.');if(current.revision>=Number.MAX_SAFE_INTEGER)return unavailable();
 const a=v.address,revision=current.revision+1;const result:unknown=await m.query('INSERT INTO account_addresses(id,user_id,type,revision,first_name,last_name,company,address_line,country_code,region_code,city_code,postal_code,email,phone,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP(3),UTC_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE revision=VALUES(revision),first_name=VALUES(first_name),last_name=VALUES(last_name),company=VALUES(company),address_line=VALUES(address_line),country_code=VALUES(country_code),region_code=VALUES(region_code),city_code=VALUES(city_code),postal_code=VALUES(postal_code),email=VALUES(email),phone=VALUES(phone),updated_at=UTC_TIMESTAMP(3)',[randomUUID(),user,type,revision,a.firstName,a.lastName,a.company,a.addressLine,a.countryCode,a.regionCode,a.cityCode,a.postalCode,a.email,a.phone]);if(!record(result)||typeof result.affectedRows!=='number'||![1,2].includes(result.affectedRows))return unavailable();return {type,revision,address:a};});});}
}
