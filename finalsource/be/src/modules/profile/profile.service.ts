import { HttpException, Injectable } from '@nestjs/common';
import { isEmail } from 'class-validator';
import { DataSource, EntityManager } from 'typeorm';
import { LoginService } from '../auth/login.service';

type Location = { countryCode: string; regionCode: string; postalCode: string };
type Update = { expectedRevision: number; fullName: string; displayName: string | null; username: string | null; secondaryEmail: string | null; phone: string | null; location: Location | null };
type ProfileRow = { revision: number; display_name: string | null; username: string | null; secondary_email: string | null; phone: string | null; country_code: string | null; region_code: string | null; postal_code: string | null };
type UserRow = { id: string; full_name: string; email: string };
const locations = [{code:'US',name:'United States',regions:[{code:'CA',name:'California'}]}];
function fail(status: number, code: string, message: string, errors?: Record<string,string[]>): never { throw new HttpException({code,message,...(errors ? {errors} : {})},status); }
function checkedWrite(result:unknown, accepted:number[]):void {
  if(!result || typeof result!=='object' || !('affectedRows' in result) || typeof result.affectedRows!=='number' || !accepted.includes(result.affectedRows)) fail(503,'PROFILE_UNAVAILABLE','Your profile is temporarily unavailable. Please try again later.');
}
function parse(input: unknown): Update {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return fail(400,'VALIDATION_ERROR','Please correct the highlighted fields.');
  const v = input as Record<string,unknown>; const keys=['expectedRevision','fullName','displayName','username','secondaryEmail','phone','location'];
  if(Object.keys(v).length!==keys.length || keys.some(key=>!(key in v)) || Object.keys(v).some(key=>!keys.includes(key))) return fail(400,'VALIDATION_ERROR','Please correct the highlighted fields.');
  const errors:Record<string,string[]>={};
  if(!Number.isSafeInteger(v.expectedRevision) || Number(v.expectedRevision)<0) errors.expectedRevision=['Enter a nonnegative revision.'];
  const fullName=typeof v.fullName==='string'?v.fullName.trim():'';
  if(Array.from(fullName).length<2 || Array.from(fullName).length>100) errors.fullName=['Full name must contain 2 to 100 characters.'];
  function text(key:string,trim=true):string|null {const value=v[key];if(value===null)return null;if(typeof value!=='string'){errors[key]=['Invalid value.'];return null;}return trim?value.trim():value;}
  const displayName=text('displayName'), username=text('username',false), email=text('secondaryEmail'), phone=text('phone',false);
  const secondaryEmail=email===null?null:email.toLowerCase();
  if(displayName!==null && (Array.from(displayName).length<1 || Array.from(displayName).length>100)) errors.displayName=['Enter 1 to 100 characters.'];
  if(username!==null && !/^[A-Za-z0-9_]{3,30}$/.test(username)) errors.username=['Enter 3 to 30 letters, numbers or underscores.'];
  if(secondaryEmail!==null && (secondaryEmail.length>254 || !isEmail(secondaryEmail))) errors.secondaryEmail=['Enter a valid email address.'];
  if(phone!==null && !/^\+[1-9][0-9]{7,14}$/.test(phone)) errors.phone=['Enter a valid international phone number.'];
  let location:Location|null=null;
  if(v.location!==null){if(!v.location || typeof v.location!=='object' || Array.isArray(v.location)) errors.location=['Enter a complete supported location.'];else{const l=v.location as Record<string,unknown>;if(Object.keys(l).length!==3 || l.countryCode!=='US' || l.regionCode!=='CA' || typeof l.postalCode!=='string' || !/^[0-9]{5}$/.test(l.postalCode)) errors.location=['Enter a complete supported location.'];else location={countryCode:'US',regionCode:'CA',postalCode:l.postalCode};}}
  if(Object.keys(errors).length)return fail(400,'VALIDATION_ERROR','Please correct the highlighted fields.',errors);
  return {expectedRevision:Number(v.expectedRevision),fullName,displayName,username,secondaryEmail,phone,location};
}
@Injectable()
export class ProfileService {
  constructor(private readonly db:DataSource,private readonly sessions:LoginService) {}
  private async userId(token:string|undefined):Promise<string>{try{return (await this.sessions.session(token)).user.id;}catch(error){if(error instanceof HttpException && error.getStatus()===401)return fail(401,'UNAUTHENTICATED','You must sign in to continue.');throw error;}}
  private async snapshot(manager:EntityManager,id:string,lock=false):Promise<{profile:{id:string;revision:number;fullName:string;displayName:string|null;username:string|null;email:string;secondaryEmail:string|null;phone:string|null;location:Location|null;avatarUrl:null};locationOptions:typeof locations}>{
    const users:UserRow[]=await manager.query(`SELECT id,full_name,email FROM users WHERE id=? AND status='ACTIVE' AND email_verified_at IS NOT NULL${lock?' FOR UPDATE':''}`,[id]);
    if(!users[0])return fail(401,'UNAUTHENTICATED','You must sign in to continue.');
    const rows:ProfileRow[]=await manager.query('SELECT revision,display_name,username,secondary_email,phone,country_code,region_code,postal_code FROM account_profiles WHERE user_id=?',[id]);const p=rows[0],u=users[0];
    return {profile:{id:u.id,revision:p?.revision??0,fullName:u.full_name,displayName:p?.display_name??null,username:p?.username??null,email:u.email,secondaryEmail:p?.secondary_email??null,phone:p?.phone??null,location:p?.country_code && p.region_code && p.postal_code?{countryCode:p.country_code,regionCode:p.region_code,postalCode:p.postal_code}:null,avatarUrl:null},locationOptions:locations};
  }
  async read(token:string|undefined):Promise<object>{return this.snapshot(this.db.manager,await this.userId(token));}
  async update(token:string|undefined,body:unknown):Promise<object>{const id=await this.userId(token),value=parse(body);return this.db.transaction(async manager=>{const current=await this.snapshot(manager,id,true);if(current.profile.revision!==value.expectedRevision)return fail(409,'PROFILE_CHANGED','Your profile changed elsewhere. Reload it before saving again.');if(current.profile.revision>=4294967295)return fail(503,'PROFILE_UNAVAILABLE','Your profile is temporarily unavailable. Please try again later.');const userWrite:unknown=await manager.query('UPDATE users SET full_name=?,updated_at=UTC_TIMESTAMP(3) WHERE id=?',[value.fullName,id]);checkedWrite(userWrite,[1]);const profileWrite:unknown=await manager.query('INSERT INTO account_profiles(user_id,revision,display_name,username,secondary_email,phone,country_code,region_code,postal_code,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP(3),UTC_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE revision=VALUES(revision),display_name=VALUES(display_name),username=VALUES(username),secondary_email=VALUES(secondary_email),phone=VALUES(phone),country_code=VALUES(country_code),region_code=VALUES(region_code),postal_code=VALUES(postal_code),updated_at=UTC_TIMESTAMP(3)',[id,current.profile.revision+1,value.displayName,value.username,value.secondaryEmail,value.phone,value.location?.countryCode??null,value.location?.regionCode??null,value.location?.postalCode??null]);checkedWrite(profileWrite,[1,2]);return this.snapshot(manager,id);});}
}
