export interface ApiSuccess<T>{success:true;message:string;data:T}
export interface ApiError{success:false;message:string;statusCode:number;timestamp:string;path:string;code?:string;errors?:Record<string,string[]>;retryAfterSeconds?:number}
export interface PendingRegistration{registrationId:string;email:string;expiresAt:string;resendAvailableAt:string}
export interface RegisterResponse extends PendingRegistration{status:'PENDING_EMAIL_VERIFICATION'}
export interface ResendResponse{registrationId:string;status:'PENDING_EMAIL_VERIFICATION';expiresAt:string;resendAvailableAt:string}
export interface VerifiedUser{id:string;fullName:string;email:string;status:'ACTIVE';emailVerified:boolean}
export type SessionUser=VerifiedUser;
export interface CurrentSession{user:SessionUser;session:{expiresAt:string}}
export interface AccountProfile{
  id:string;
  revision:number;
  fullName:string;
  displayName:string|null;
  username:string|null;
  email:string;
  secondaryEmail:string|null;
  phone:string|null;
  location:{countryCode:string;regionCode:string;postalCode:string}|null;
  avatarUrl:string|null;
}
export interface ProfileLocationOption{code:string;name:string;regions:Array<{code:string;name:string}>}
export interface AccountProfileResponse{profile:AccountProfile;locationOptions:ProfileLocationOption[]}
export interface RecoveryRequestResponse{status:'REQUEST_ACCEPTED'}
export interface PasswordResetResponse{status:'PASSWORD_RESET'}
