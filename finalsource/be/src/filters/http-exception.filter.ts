import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthError } from '../auth/auth-error';
import { CatalogApiError } from '../common/errors/catalog-api-error';
import { CheckoutApiError } from '../checkout/checkout-api-error';
import { TrackingApiError } from '../checkout/tracking-api-error';
import { AccountProfileError } from '../account-profile/account-profile-error';
import { BrowsingHistoryError } from '../browsing-history/browsing-history-error';
import { SavedAddressError } from '../saved-addresses/saved-address-error';
import { HelpApiError } from '../help/help-api.error';
import { SupportApiError } from '../support/support-api.error';
import { BlogApiError } from '../blog/blog-api.error';

const GENERIC_MESSAGE='Unable to complete your request. Please try again later.';
const VALIDATION_MESSAGE='Please correct the highlighted fields.';
const BAD_REQUEST_STATUS: number = HttpStatus.BAD_REQUEST;
const UNAUTHORIZED_STATUS: number = HttpStatus.UNAUTHORIZED;
const CONFLICT_STATUS: number = HttpStatus.CONFLICT;
const SERVICE_UNAVAILABLE_STATUS: number = HttpStatus.SERVICE_UNAVAILABLE;
const VALIDATION_FIELDS=new Set(['fullName','email','password','currentPassword','newPassword','confirmPassword','acceptTerms','registrationId','code','recoveryCode','expectedCartRevision','contact','contact.email','contact.phone','billingAddress','billingAddress.firstName','billingAddress.lastName','billingAddress.company','billingAddress.addressLine','billingAddress.countryCode','billingAddress.regionCode','billingAddress.cityCode','billingAddress.postalCode','shipToDifferentAddress','shippingAddress','shippingAddress.firstName','shippingAddress.lastName','shippingAddress.company','shippingAddress.addressLine','shippingAddress.countryCode','shippingAddress.regionCode','shippingAddress.cityCode','shippingAddress.postalCode','paymentMethod','orderNotes','quoteId','q','date','page','revision','enabled','productId','submissionId','subject','message']);
const trackingLogger=new Logger('OrderTracking');

@Catch()
export class HttpExceptionFilter implements ExceptionFilter{
  catch(exception:unknown,host:ArgumentsHost):void{
    const context=host.switchToHttp(),response=context.getResponse<Response>(),request=context.getRequest<Request>();
    const status=exception instanceof HttpException?exception.getStatus():HttpStatus.INTERNAL_SERVER_ERROR;
    if(request.path.startsWith('/api/v1/blog')){
      const error=exception instanceof BlogApiError?exception:null;
      const body=exception instanceof HttpException?exception.getResponse():null;
      const bodyObject=typeof body==='object'&&body!==null?body as Record<string,unknown>:null;
      const code=error?.code??(typeof bodyObject?.code==='string'?bodyObject.code:'INTERNAL_ERROR');
      const message=error?.safeMessage??(status===BAD_REQUEST_STATUS?VALIDATION_MESSAGE:status===404?'This article is not available.':status===SERVICE_UNAVAILABLE_STATUS?'Blog content is temporarily unavailable. Please try again later.':GENERIC_MESSAGE);
      response.status(status).json({success:false,statusCode:status,code,message,timestamp:new Date().toISOString(),path:request.path});
      return;
    }
    if(request.path==='/api/v1/support/requests'){
      const supportError=exception instanceof SupportApiError?exception:null;
      const body=exception instanceof HttpException?exception.getResponse():null;
      const bodyObject=typeof body==='object'&&body!==null?body as Record<string,unknown>:null;
      const code=supportError?.code??(typeof bodyObject?.code==='string'?bodyObject.code:'INTERNAL_ERROR');
      const message=supportError?.safeMessage??(code==='VALIDATION_ERROR'?'Please correct the highlighted fields.':code==='INTERNAL_ERROR'?'Unable to complete your request. Please try again later.':status===409?'This submission identifier was already used for different content.':status===429?'Too many support requests. Please try again later.':status===503?'Support requests are temporarily unavailable. Please try again later.':'Unable to complete your request. Please try again later.');
      const errors=typeof bodyObject?.errors==='object'&&bodyObject.errors!==null?this.safeErrors(bodyObject.errors as Record<string,unknown>):undefined;
      const retry=supportError?.retryAfterSeconds??(typeof bodyObject?.retryAfterSeconds==='number'?bodyObject.retryAfterSeconds:undefined);
      if(status===429&&Number.isInteger(retry)&&retry!==undefined&&retry>0)response.setHeader('Retry-After',String(retry));
      response.status(status).json({success:false,statusCode:status,code,message,timestamp:new Date().toISOString(),path:request.path,...(errors&&Object.keys(errors).length>0?{errors}:{}),...(status===429&&retry&&retry>0?{retryAfterSeconds:retry}:{})});
      return;
    }
    if(request.path==='/api/v1/faqs'||request.path==='/api/v1/help/topics'){
      const message=exception instanceof HelpApiError?exception.safeMessage:status===BAD_REQUEST_STATUS?'Please correct the highlighted fields.':status===SERVICE_UNAVAILABLE_STATUS?'Help content is temporarily unavailable. Please try again later.':'Unable to complete your request. Please try again later.';
      response.status(status).json({success:false,statusCode:status,message,timestamp:new Date().toISOString(),path:request.path});
      return;
    }
    if(request.path.startsWith('/api/v1/account/addresses')){
      const error=exception instanceof SavedAddressError?exception:null;
      const message=error?.safeMessage??(status===BAD_REQUEST_STATUS?'Please correct the highlighted fields.':status===UNAUTHORIZED_STATUS?'You must sign in to continue.':status===CONFLICT_STATUS?'This address changed elsewhere. Reload it before saving again.':status===422?'This location is outside the supported address area.':status===SERVICE_UNAVAILABLE_STATUS?'Saved addresses are temporarily unavailable. Please try again later.':GENERIC_MESSAGE);
      response.status(status).json({success:false,statusCode:status,message,timestamp:new Date().toISOString(),path:request.path});
      return;
    }
    if(request.path==='/api/v1/account/profile'){
      const message=exception instanceof AccountProfileError?exception.safeMessage:status===BAD_REQUEST_STATUS?VALIDATION_MESSAGE:status===UNAUTHORIZED_STATUS?'You must sign in to continue.':status===CONFLICT_STATUS?'Your profile changed elsewhere. Reload it before saving again.':status===SERVICE_UNAVAILABLE_STATUS?'Your profile is temporarily unavailable. Please try again later.':GENERIC_MESSAGE;
      response.status(status).json({success:false,statusCode:status,message,timestamp:new Date().toISOString(),path:request.path});
      return;
    }
    if(request.path.startsWith('/api/v1/account/browsing-history')){
      const error=exception instanceof BrowsingHistoryError?exception:null;
      const message=error?.safeMessage??(status===BAD_REQUEST_STATUS?VALIDATION_MESSAGE:status===UNAUTHORIZED_STATUS?'You must sign in to continue.':GENERIC_MESSAGE);
      const body=exception instanceof HttpException?exception.getResponse():null;
      const bodyObject=typeof body==='object'&&body!==null?body as Record<string,unknown>:null;
      const code=error?.code??(status===BAD_REQUEST_STATUS&&bodyObject?.code==='VALIDATION_ERROR'?'VALIDATION_ERROR':undefined);
      const rawErrors=error?.errors??(typeof bodyObject?.errors==='object'&&bodyObject.errors!==null?bodyObject.errors as Record<string,unknown>:undefined);
      response.status(status).json({success:false,statusCode:status,message,timestamp:new Date().toISOString(),path:request.path,...(code?{code}:{}),...(rawErrors?{errors:this.safeErrors(rawErrors)}:{})});
      return;
    }
    if(request.path==='/api/v1/orders/track'){
      const message=exception instanceof TrackingApiError?exception.safeMessage:status===BAD_REQUEST_STATUS?VALIDATION_MESSAGE:GENERIC_MESSAGE;
      if(status===BAD_REQUEST_STATUS)trackingLogger.warn(JSON.stringify({event:'order_tracking_lookup',outcome:'failure',category:'invalid_request',status}));
      response.status(status).json({success:false,statusCode:status,message,timestamp:new Date().toISOString(),path:request.path});
      return;
    }
    if(request.path==='/api/v1/cart'||request.path.startsWith('/api/v1/cart/')){
      let message=GENERIC_MESSAGE;
      if(exception instanceof CatalogApiError)message=exception.safeMessage;
      else if(exception instanceof HttpException){
        const body=exception.getResponse();
        if(typeof body==='object'&&body!==null&&(body as Record<string,unknown>).code==='VALIDATION_ERROR')message=VALIDATION_MESSAGE;
      }
      response.status(status).json({success:false,statusCode:status,message,timestamp:new Date().toISOString(),path:request.path});
      return;
    }
    if(exception instanceof CatalogApiError){
      response.status(status).json({success:false,statusCode:status,message:exception.safeMessage,timestamp:new Date().toISOString(),path:request.path});
      return;
    }
    if(exception instanceof CheckoutApiError){
      response.status(status).json({success:false,statusCode:status,message:exception.safeMessage,timestamp:new Date().toISOString(),path:request.path,code:exception.code,...(exception.errors?{errors:this.safeErrors(exception.errors)}:{})});
      return;
    }
    let message=GENERIC_MESSAGE,code='INTERNAL_ERROR';
    const extras:Record<string,unknown>={};
    if(exception instanceof AuthError){
      message=exception.safe.message;code=exception.safe.code;
      if(exception.safe.errors)extras.errors=this.safeErrors(exception.safe.errors);
      const delay=exception.safe.retryAfterSeconds;
      if(Number.isInteger(delay)&&typeof delay==='number'&&delay>0){extras.retryAfterSeconds=delay;response.setHeader('Retry-After',String(delay));}
    }else if(exception instanceof HttpException){
      const body=exception.getResponse();
      if(typeof body==='object'&&body!==null&&(body as Record<string,unknown>).code==='VALIDATION_ERROR'){
        code='VALIDATION_ERROR';message=VALIDATION_MESSAGE;
        const errors=(body as Record<string,unknown>).errors;
        if(typeof errors==='object'&&errors!==null)extras.errors=this.safeErrors(errors as Record<string,unknown>);
      }
    }
    response.status(status).json({success:false,statusCode:status,message,timestamp:new Date().toISOString(),path:request.path,code,...extras});
  }
  private safeErrors(value:Record<string,unknown>):Record<string,string[]>{
    const errors:Record<string,string[]>={};
    for(const [field,messages] of Object.entries(value)){
      if(!VALIDATION_FIELDS.has(field)||!Array.isArray(messages))continue;
      const safe=messages.filter((item):item is string=>typeof item==='string').slice(0,8);
      if(safe.length)errors[field]=safe;
    }
    return errors;
  }
}
