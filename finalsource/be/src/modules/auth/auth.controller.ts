import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { ResponseMessage } from '../../common/response-message.decorator';
import { AuthService } from './auth.service';
import type { LoginResponse, RegisterResponse } from './auth.types';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Login successful.')
  @ApiOperation({ summary: 'Authenticate a user' })
  @ApiOkResponse({ description: 'Login successful' })
  @ApiUnauthorizedResponse({ description: 'Incorrect email or password.' })
  login(@Body() dto: LoginDto): Promise<LoginResponse> {
    return this.authService.login(dto);
  }

  @Post('register')
  @ResponseMessage('Registration successful')
  @ApiOperation({ summary: 'Register a user' })
  @ApiCreatedResponse({ description: 'Registration successful' })
  @ApiConflictResponse({ description: 'This email is already registered.' })
  @ApiBadRequestResponse({ description: 'Passwords do not match or request validation failed.' })
  register(@Body() dto: RegisterDto): Promise<RegisterResponse> {
    return this.authService.register(dto);
  }
}
