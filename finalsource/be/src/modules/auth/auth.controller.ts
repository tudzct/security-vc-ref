import { Body, Controller, Post, SetMetadata } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuthService, LoginResult, RegisterResult } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @SetMetadata('responseMessage', 'Registration successful')
  @ApiOperation({ summary: 'Create an account and establish a session' })
  @ApiCreatedResponse({ schema: { type: 'object', properties: {
    success: { type: 'boolean', example: true }, message: { type: 'string', example: 'Registration successful' },
    data: { type: 'object', properties: { token: { type: 'string' }, user: { type: 'object', properties: {
      id: { type: 'integer' }, fullName: { type: 'string' }, email: { type: 'string', format: 'email' },
    } } } },
  } } })
  @ApiConflictResponse({ description: 'This email is already registered.' })
  @ApiBadRequestResponse({ description: 'Invalid fields or passwords do not match.' })
  register(@Body() input: RegisterDto): Promise<RegisterResult> { return this.auth.register(input); }

  @Post('login')
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiCreatedResponse({ schema: {
    type: 'object', properties: {
      success: { type: 'boolean', example: true },
      message: { type: 'string', example: 'Request completed successfully' },
      data: { type: 'object', properties: {
        accessToken: { type: 'string' },
        user: { type: 'object', properties: {
          id: { type: 'integer' }, fullName: { type: 'string' }, email: { type: 'string', format: 'email' },
        } },
      } },
    },
  } })
  @ApiUnauthorizedResponse({ schema: {
    type: 'object', properties: {
      success: { type: 'boolean', example: false }, statusCode: { type: 'integer', example: 401 },
      message: { type: 'string', example: 'Incorrect email or password.' },
      timestamp: { type: 'string', format: 'date-time' }, path: { type: 'string', example: '/api/auth/login' },
    },
  } })
  login(@Body() input: LoginDto): Promise<LoginResult> {
    return this.auth.login(input);
  }
}
