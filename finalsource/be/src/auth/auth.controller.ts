import { Body, CanActivate, Controller, ExecutionContext, Get, HttpCode, HttpStatus, Injectable, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { VerifyDto } from './dto/verify.dto';
import { ResendDto } from './dto/resend.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AuthService } from './auth.service';
import { PasswordRecoveryService } from './password-recovery.service';
import { UseGuards, UseInterceptors } from '@nestjs/common';
import { authError } from './auth-error';
import { SecurityAuditInterceptor } from './security-audit.interceptor';
import { RateLimitGuard } from './rate-limit.guard';

@Injectable()
class JsonContentTypeGuard implements CanActivate {
  canActivate(context:ExecutionContext):boolean {
    const request=context.switchToHttp().getRequest<Request>();
    const contentType=request.headers['content-type']??'';
    if(!/^application\/json(?:\s*;|$)/i.test(contentType))throw authError(415,'UNSUPPORTED_MEDIA_TYPE','Use application/json for this request.');
    return true;
  }
}

@ApiTags('registration')
@Controller('v1/auth')
@UseGuards(RateLimitGuard)
@UseInterceptors(SecurityAuditInterceptor)
export class AuthController {
  constructor(private readonly auth: AuthService,private readonly recovery:PasswordRecoveryService) {}
  @Post('login') @HttpCode(HttpStatus.OK) @UseGuards(JsonContentTypeGuard) @ApiOperation({summary:'Sign in an active verified customer'})
  login(@Body() body:LoginDto,@Req() request:Request,@Res({passthrough:true}) response:Response) {
    return this.auth.login(body,request.ip||request.socket.remoteAddress||'unknown',response);
  }
  @Get('session') @ApiOperation({summary:'Read the current browser session'})
  session(@Req() request:Request) {
    const cookieHeader=request.headers.cookie??'';
    const cookie=cookieHeader.split(';').map((part)=>part.trim()).find((part)=>part.startsWith('clicon_session='));
    return this.auth.readSession(cookie?cookie.slice('clicon_session='.length):null);
  }
  @Post('register') @ApiOperation({summary:'Start email registration'})
  register(@Body() body:RegisterDto) { return this.auth.register(body); }
  @Post('verify-email') @HttpCode(HttpStatus.OK) @ApiOperation({summary:'Verify email and activate account'})
  verify(@Body() body:VerifyDto) { return this.auth.verify(body); }
  @Post('resend-verification') @HttpCode(HttpStatus.OK) @ApiOperation({summary:'Resend email verification code'})
  resend(@Body() body:ResendDto) { return this.auth.resend(body); }
  @Post('forgot-password') @HttpCode(HttpStatus.ACCEPTED) @UseGuards(JsonContentTypeGuard) @ApiOperation({summary:'Request a password recovery email'})
  forgotPassword(@Body() body:ForgotPasswordDto) { return this.recovery.requestRecovery(body); }
  @Post('reset-password') @HttpCode(HttpStatus.OK) @UseGuards(JsonContentTypeGuard) @ApiOperation({summary:'Set a new password from a recovery link'})
  resetPassword(@Body() body:ResetPasswordDto) { return this.recovery.resetPassword(body); }
  @Post('change-password') @HttpCode(HttpStatus.OK) @UseGuards(JsonContentTypeGuard) @ApiOperation({summary:'Change the authenticated customer password'})
  changePassword(@Body() body:ChangePasswordDto,@Req() request:Request,@Res({passthrough:true}) response:Response) {
    if (Object.keys(request.query).length > 0) throw authError(400,'VALIDATION_ERROR','Please correct the highlighted fields.');
    const cookieHeader=request.headers.cookie??'';
    const cookie=cookieHeader.split(';').map((part)=>part.trim()).find((part)=>part.startsWith('clicon_session='));
    return this.auth.changePassword(body,cookie?cookie.slice('clicon_session='.length):null,response);
  }
}
