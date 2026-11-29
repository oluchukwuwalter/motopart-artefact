import {
  Controller,
  Post,
  Patch,
  Body,
  ValidationPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
  Get,
  Res,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

import { AuthService } from './auth.service';

import {
  SignupDto,
  SigninDto,
  VerifyEmailDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  ResendVerificationDto,
  UpdateProfileDto,
} from './dto';

import { AuthGuard } from '@nestjs/passport';
import { GoogleAuthGuard } from './strategies/google.guard';
import { Response } from 'express';

import { UpdatePasswordDto } from './dto/setting';

import { RequestEmailChangeDto } from './dto/request-email-change.dto';
import { ConfirmEmailChangeDto } from './dto/confirm-email-change.dto';

@ApiTags('Auth')
@Controller('api/v1/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  // ============================================================
  // CURRENT USER
  // ============================================================

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({
    summary: 'Get current user session data',
  })
  async getMe(@Req() req: any) {
    return await this.authService.getMe(
      req.user.id,
    );
  }

  // ============================================================
  // PROFILE
  // ============================================================

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({
    summary: 'Get the authenticated user profile',
  })
  async getProfile(@Req() req: any) {
    return await this.authService.getProfile(
      req.user.id,
    );
  }

  @Patch('profile')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update the authenticated user profile',
  })
  async updateProfile(
    @Req() req: any,
    @Body(ValidationPipe)
    dto: UpdateProfileDto,
  ) {
    return await this.authService.updateProfile(
      req.user.id,
      dto,
    );
  }

  // ============================================================
  // SIGNUP
  // ============================================================

  @Post('signup')
  @ApiOperation({
    summary: 'Register a new Buyer or Vendor',
  })
  @ApiResponse({
    status: 201,
    description:
      'User successfully created, OTP sent.',
  })
  signup(
    @Body(ValidationPipe)
    signupDto: SignupDto,
  ) {
    return this.authService.signup(signupDto);
  }

  // ============================================================
  // SIGNIN
  // ============================================================

  @Post('signin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Log in and receive JWT',
  })
  async signin(
    @Body(ValidationPipe)
    signinDto: SigninDto,
    @Res({ passthrough: true })
    res: Response,
  ) {
    const {
      accessToken,
      user,
    } = await this.authService.signin(
      signinDto,
    );

    const isProduction =
      process.env.NODE_ENV === 'production';

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      ...(isProduction && {
        domain: '.motopartng.com',
      }),
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });

    return {
      message: 'Logged in successfully',
      user,
    };
  }

  // ============================================================
  // GOOGLE AUTH
  // ============================================================

  @Get('google')
  @UseGuards(GoogleAuthGuard)
  async googleAuth() {}

  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  async googleAuthRedirect(
    @Req() req: any,
    @Res() res: Response,
  ) {
    try {
      const state = req.user.state;

      const {
        accessToken,
        role: finalRole,
      } = await this.authService.googleLogin(
        req.user,
        state,
      );

      const isProduction =
        process.env.NODE_ENV === 'production';

      res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        ...(isProduction && {
          domain: '.motopartng.com',
        }),
        maxAge: 1000 * 60 * 60 * 24 * 7,
      });

      const targetPath =
        finalRole === 'VENDOR'
          ? '/vendor/Inventory'
          : '/';

      return res.redirect(
        `${process.env.FRONTEND_URL}${targetPath}`,
      );
    } catch (error: any) {
      if (error.message === 'USER_NOT_FOUND') {
        return res.redirect(
          `${process.env.FRONTEND_URL}/signin?error=not_found`,
        );
      }

      return res.redirect(
        `${process.env.FRONTEND_URL}/signin?error=auth_failed`,
      );
    }
  }

  // ============================================================
  // EMAIL VERIFICATION
  // ============================================================

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  verifyEmail(
    @Body(ValidationPipe)
    verifyEmailDto: VerifyEmailDto,
  ) {
    return this.authService.verifyEmail(
      verifyEmailDto,
    );
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  resendVerification(
    @Body(ValidationPipe)
    resendVerificationDto: ResendVerificationDto,
  ) {
    return this.authService.resendVerificationEmail(
      resendVerificationDto.email,
    );
  }

  // ============================================================
  // PASSWORD RESET
  // ============================================================

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  forgotPassword(
    @Body(ValidationPipe)
    forgotPasswordDto: ForgotPasswordDto,
  ) {
    return this.authService.forgotPassword(
      forgotPasswordDto,
    );
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  resetPassword(
    @Body(ValidationPipe)
    resetPasswordDto: ResetPasswordDto,
  ) {
    return this.authService.resetPassword(
      resetPasswordDto,
    );
  }

  // ============================================================
  // LOGOUT
  // ============================================================

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(
    @Res({ passthrough: true })
    res: Response,
  ) {
    const isProduction =
      process.env.NODE_ENV === 'production';

    res.cookie('accessToken', '', {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      ...(isProduction && {
        domain: '.motopartng.com',
      }),
      expires: new Date(0),
    });

    return {
      message: 'Logged out successfully',
    };
  }

  // ============================================================
  // UPDATE PASSWORD
  // ============================================================

  @Post('update-password')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update password for a logged-in user',
  })
  async updatePassword(
    @Req() req: any,
    @Body(ValidationPipe)
    updatePasswordDto: UpdatePasswordDto,
  ) {
    return await this.authService.updatePassword(
      req.user.id,
      updatePasswordDto,
    );
  }

  // ============================================================
  // REQUEST EMAIL CHANGE
  // ============================================================

  @Post('request-email-change')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Request a change to the authenticated user email',
  })
  async requestEmailChange(
    @Req() req: any,
    @Body(ValidationPipe)
    dto: RequestEmailChangeDto,
  ) {
    return await this.authService.requestEmailChange(
      req.user.id,
      dto,
    );
  }

  // ============================================================
  // CONFIRM EMAIL CHANGE
  // ============================================================

  @Post('confirm-email-change')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Confirm the authenticated user email change',
  })
  async confirmEmailChange(
    @Req() req: any,
    @Body(ValidationPipe)
    dto: ConfirmEmailChangeDto,
  ) {
    return await this.authService.confirmEmailChange(
      req.user.id,
      dto,
    );
  }
}