import { Body, Controller, HttpCode, HttpStatus, Post, SetMetadata } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { LoginResult } from './auth.types';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post('login') @HttpCode(HttpStatus.OK) @SetMetadata('responseMessage', 'Login successful')
  @ApiOperation({ summary: 'Authenticate with email and password' })
  @ApiResponse({ status: 200, description: 'Login successful' }) @ApiResponse({ status: 401, description: 'Incorrect email or password.' })
  login(@Body() input: LoginDto): Promise<LoginResult> { return this.auth.login(input); }
}
