import {
  Controller,
  Post,
  Body,
  ValidationPipe,
  Res,
  UseGuards,
  Get,
  Req,
  Param,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, LoginResponseDto } from './dto/login.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { RegisterDto } from './dto/register.dto';
import { Response, Request } from 'express';
import * as dotenv from 'dotenv';
import { JwtOrAuthGuard } from './jwt-or-auth.guard';
import { successResponse } from 'src/common/utils/response.util';
import {
  ACCESS_TOKEN,
  ACCESS_TOKEN_COOKIE_MAX_AGE,
  ADMIN_ACCESS_TOKEN,
} from 'src/common/app.constants';

dotenv.config();
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({
    summary: 'Login for regular users',
    description:
      'Authenticates a regular user and sets an access token in the cookie.',
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 201,
    description: 'Login successful. Sets access token in cookie.',
    type: LoginResponseDto,
  })
  async login(
    @Body(new ValidationPipe()) loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginResponseDto> {
    const { access_token, user } = await this.authService.login(loginDto);

    res.cookie(ACCESS_TOKEN, access_token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: ACCESS_TOKEN_COOKIE_MAX_AGE,
      path: '/',
    });
    res.clearCookie(ADMIN_ACCESS_TOKEN, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      path: '/',
    });
    return { user };
  }

  @Post('admin/login')
  @ApiOperation({
    summary: 'Login for admin users',
    description:
      'Authenticates an admin user and sets an admin access token in the cookie.',
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'Admin login. Sets cookie.' })
  async adminLogin(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const { access_token, user } = await this.authService.login(dto, true);
      res.cookie(ADMIN_ACCESS_TOKEN, access_token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: ACCESS_TOKEN_COOKIE_MAX_AGE,
        path: '/',
      });
      res.clearCookie(ACCESS_TOKEN, {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        path: '/',
      });
      return { user };
    } catch (err: any) {
      console.log(err);
    }
  }

  @Post('register')
  @ApiOperation({
    summary: 'Register a new user',
    description: 'Registers a new user account using the provided information.',
  })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ status: 201, description: 'User registered successfully.' })
  async register(@Body(new ValidationPipe()) registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('logout/:id')
  @UseGuards(JwtOrAuthGuard)
  @ApiOperation({
    summary: 'Logout user and clear token',
    description:
      'Logs out the user by ID and clears the authentication cookie.',
    tags: ['User', 'Admin'],
  })
  @ApiResponse({ status: 200, description: 'Logout successful.' })
  async logout(
    @Param('id') id: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.logout(id, res);
  }

  @Get('validate-token')
  @UseGuards(JwtOrAuthGuard)
  @ApiOperation({
    summary: 'Validate access token',
    description:
      'Checks the validity of the access token and returns user data if valid.',
    tags: ['User', 'Admin'],
  })
  @ApiResponse({
    status: 200,
    description: 'Token is valid and user data returned.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - token missing or invalid.',
  })
  validateToken(@Req() req: Request) {
    const user = (req as Request & { user?: any }).user;
    return successResponse(user, 'User is validated', 200);
  }

  @Post('admin/refresh')
  @ApiOperation({
    summary: 'Refresh admin access token',
    description: 'Generates a new access token from a valid refresh token.',
  })
  @ApiResponse({
    status: 200,
    description: 'Access admin token refreshed successfully.',
  })
  async adminRefresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const accessToken = req.cookies?.admin_access_token;
    const { access_token } = await this.authService.refresh(accessToken);

    res.cookie(ADMIN_ACCESS_TOKEN, access_token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: ACCESS_TOKEN_COOKIE_MAX_AGE,
      path: '/',
    });

    return { access_token };
  }

  @Post('refresh')
  @ApiOperation({
    summary: 'Refresh access token',
    description: 'Generates a new access token from a valid refresh token.',
  })
  @ApiResponse({
    status: 200,
    description: 'Access token refreshed successfully.',
  })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const accessToken = req.cookies?.access_token;
    const { access_token } = await this.authService.refresh(accessToken);

    res.cookie(ACCESS_TOKEN, access_token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: ACCESS_TOKEN_COOKIE_MAX_AGE,
      path: '/',
    });

    return { access_token };
  }
}
