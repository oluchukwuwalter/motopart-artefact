import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';

import { PrismaService } from '../prisma/prisma.service';

import {
  SignupDto,
  SigninDto,
  VerifyEmailDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  UpdateProfileDto,
} from './dto';

import { EmailService } from '../common/email.service';

import { RequestEmailChangeDto } from './dto/request-email-change.dto';
import { ConfirmEmailChangeDto } from './dto/confirm-email-change.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
  ) {}

  // ==========================================
  // HELPERS
  // ==========================================

  /**
   * Generate a 6-digit verification OTP.
   */
  private generateOTP(): string {
    return Math.floor(
      100000 + Math.random() * 900000,
    ).toString();
  }

  /**
   * Ensure the user exists.
   */
  private ensureUserExists(user: any): void {
    if (!user) {
      throw new NotFoundException(
        'User session invalid or user not found',
      );
    }
  }

  /**
   * Ensure the user account is active.
   */
  private ensureUserIsActive(user: any): void {
    if (!user.isActive) {
      throw new UnauthorizedException(
        'Your account has been deactivated. Please contact MotoPartNG support.',
      );
    }
  }

  // ==========================================
  // GET CURRENT USER
  // ==========================================

  async getMe(userId: string) {
    const user =
      await this.prisma.user.findUnique({
        where: {
          id: userId,
        },
        include: {
          vendorProfile: true,
        },
      });

    this.ensureUserExists(user);
    this.ensureUserIsActive(user);

    /*
     * Never expose passwords, authentication OTPs,
     * or email-change verification credentials.
     */
    const {
      password,
      otpCode,
      otpCreatedAt,
      otpExpiresAt,
      pendingEmail,
      emailChangeOtp,
      emailChangeOtpExpiresAt,
      ...userWithoutSensitiveData
    } = user;

    return userWithoutSensitiveData;
  }

  // ==========================================
  // SIGN UP
  // ==========================================

  async signup(
    signupDto: SignupDto,
  ): Promise<{
    message: string;
    userId: string;
  }> {
    const {
      email,
      password,
      role,
    } = signupDto;

    const existingUser =
      await this.prisma.user.findUnique({
        where: {
          email,
        },
      });

    if (existingUser) {
      throw new ConflictException(
        'Email already registered',
      );
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const otpCode =
      this.generateOTP();

    const otpCreatedAt =
      new Date();

    const otpExpiresAt =
      new Date(
        Date.now() + 15 * 60 * 1000,
      );

    const savedUser =
      await this.prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          role,
          otpCode,
          otpCreatedAt,
          otpExpiresAt,
          emailVerified: false,
          isActive: true,
        },
      });

    // Automatically create VendorProfile
    // when a user registers as a vendor.
    if (role === 'VENDOR') {
      await this.prisma.vendorProfile.create({
        data: {
          user: {
            connect: {
              id: savedUser.id,
            },
          },
        },
      });
    }

    await this.emailService.sendVerificationEmail(
      email,
      otpCode,
      savedUser.firstName || 'User',
    );

    return {
      message:
        'Signup successful. Please verify your email with the OTP sent.',
      userId: savedUser.id,
    };
  }

  // ==========================================
  // SIGN IN
  // ==========================================

  async signin(
    signinDto: SigninDto,
  ): Promise<{
    accessToken: string;
    user: any;
  }> {
    const {
      email,
      password,
    } = signinDto;

    const user =
      await this.prisma.user.findUnique({
        where: {
          email,
        },
      });

    if (!user) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    // Account status must be checked before
    // granting an authentication token.
    this.ensureUserIsActive(user);

    const isPasswordValid =
      await bcrypt.compare(
        password,
        user.password,
      );

    if (!isPasswordValid) {
      throw new UnauthorizedException(
        'Invalid email or password',
      );
    }

    if (!user.emailVerified) {
      throw new UnauthorizedException(
        'Please verify your email before signing in',
      );
    }

    const accessToken =
      this.jwtService.sign({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      });

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }

  // ==========================================
  // GOOGLE LOGIN
  // ==========================================

  async googleLogin(
    reqUser: any,
    state?: string,
  ): Promise<{
    accessToken: string;
    role: string;
  }> {
    let user =
      await this.prisma.user.findUnique({
        where: {
          email: reqUser.email,
        },
        include: {
          vendorProfile: true,
        },
      });

    // Login-only flow:
    // do not create a new user when the user
    // doesn't already exist.
    if (!user && state === 'login') {
      throw new Error('USER_NOT_FOUND');
    }

    const targetRole =
      state === 'VENDOR'
        ? 'VENDOR'
        : 'BUYER';

    if (user) {
      // Prevent deactivated accounts from
      // bypassing account status through Google.
      this.ensureUserIsActive(user);

      // Existing buyer converting to vendor.
      if (
        targetRole === 'VENDOR' &&
        !user.vendorProfile
      ) {
        user =
          await this.prisma.user.update({
            where: {
              id: user.id,
            },
            data: {
              role: 'VENDOR',
              vendorProfile: {
                create: {},
              },
            },
            include: {
              vendorProfile: true,
            },
          });
      }
    } else {
      const randomPassword =
        crypto
          .randomBytes(32)
          .toString('hex');

      const hashedPassword =
        await bcrypt.hash(
          randomPassword,
          10,
        );

      user =
        await this.prisma.user.create({
          data: {
            email: reqUser.email,

            firstName:
              reqUser.firstName ||
              reqUser.given_name ||
              null,

            lastName:
              reqUser.lastName ||
              reqUser.family_name ||
              null,

            password: hashedPassword,

            role: targetRole,

            emailVerified: true,

            isActive: true,

            ...(targetRole === 'VENDOR' && {
              vendorProfile: {
                create: {},
              },
            }),
          },

          include: {
            vendorProfile: true,
          },
        });
    }

    // Final protection before issuing token.
    this.ensureUserIsActive(user);

    const accessToken =
      this.jwtService.sign({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      });

    return {
      accessToken,
      role: user.role,
    };
  }

  // ==========================================
  // VERIFY EMAIL
  // ==========================================

  async verifyEmail(
    verifyEmailDto: VerifyEmailDto,
  ): Promise<{
    message: string;
  }> {
    const {
      email,
      otpCode,
    } = verifyEmailDto;

    const user =
      await this.prisma.user.findUnique({
        where: {
          email,
        },
      });

    if (
      !user ||
      user.otpCode !== otpCode
    ) {
      throw new BadRequestException(
        'Invalid OTP code',
      );
    }

    if (
      user.otpExpiresAt &&
      user.otpExpiresAt < new Date()
    ) {
      throw new UnauthorizedException(
        'OTP has expired. Please request a new one.',
      );
    }

    await this.prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        emailVerified: true,
        otpCode: null,
        otpExpiresAt: null,
        otpCreatedAt: null,
      },
    });

    return {
      message:
        'Email verified successfully',
    };
  }

  // ==========================================
  // RESEND VERIFICATION EMAIL
  // ==========================================

  async resendVerificationEmail(
    email: string,
  ): Promise<{
    message: string;
  }> {
    const user =
      await this.prisma.user.findUnique({
        where: {
          email,
        },
      });

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    if (user.emailVerified) {
      throw new ConflictException(
        'Email already verified',
      );
    }

    if (
      user.otpCreatedAt &&
      new Date().getTime() -
        user.otpCreatedAt.getTime() <
        60000
    ) {
      throw new ConflictException(
        'Please wait 60 seconds before requesting a new OTP',
      );
    }

    const otpCode =
      this.generateOTP();

    const otpCreatedAt =
      new Date();

    const otpExpiresAt =
      new Date(
        Date.now() + 15 * 60 * 1000,
      );

    await this.prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        otpCode,
        otpCreatedAt,
        otpExpiresAt,
      },
    });

    await this.emailService.sendVerificationEmail(
      email,
      otpCode,
      user.firstName || 'User',
    );

    return {
      message:
        'New verification OTP sent',
    };
  }

  // ==========================================
  // FORGOT PASSWORD
  // ==========================================

  async forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<{
    message: string;
  }> {
    const {
      email,
    } = forgotPasswordDto;

    const user =
      await this.prisma.user.findUnique({
        where: {
          email,
        },
      });

    // Do not reveal whether an account exists.
    if (!user) {
      return {
        message:
          'If that email exists, a reset link has been sent.',
      };
    }

    const resetToken =
      crypto
        .randomBytes(32)
        .toString('hex');

    const otpCreatedAt =
      new Date();

    const otpExpiresAt =
      new Date(
        Date.now() + 15 * 60 * 1000,
      );

    await this.prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        otpCode: resetToken,
        otpCreatedAt,
        otpExpiresAt,
      },
    });

    this.emailService
      .sendPasswordResetEmail(
        email,
        resetToken,
        user.firstName || 'User',
      )
      .catch((error) => {
        console.error(
          `[ForgotPassword Error] Failed to send email to ${email}:`,
          error,
        );
      });

    return {
      message:
        'If that email exists, a reset link has been sent.',
    };
  }

  // ==========================================
  // RESET PASSWORD
  // ==========================================

  async resetPassword(
    resetPasswordDto: ResetPasswordDto,
  ): Promise<{
    message: string;
  }> {
    const {
      email,
      otpCode,
      newPassword,
    } = resetPasswordDto;

    const user =
      await this.prisma.user.findFirst({
        where: {
          email,
          otpCode,
        },
      });

    if (!user) {
      throw new BadRequestException(
        'Invalid or expired reset link.',
      );
    }

    if (
      user.otpExpiresAt &&
      user.otpExpiresAt < new Date()
    ) {
      throw new UnauthorizedException(
        'Reset link has expired',
      );
    }

    const hashedPassword =
      await bcrypt.hash(
        newPassword,
        10,
      );

    await this.prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        password: hashedPassword,
        otpCode: null,
        otpExpiresAt: null,
        otpCreatedAt: null,
      },
    });

    return {
      message:
        'Password reset successfully',
    };
  }

  // ==========================================
  // UPDATE PASSWORD
  // ==========================================

  async updatePassword(
    userId: string,
    updatePasswordDto: any,
  ): Promise<{
    message: string;
  }> {
    const {
      currentPassword,
      newPassword,
    } = updatePasswordDto;

    const user =
      await this.prisma.user.findUnique({
        where: {
          id: userId,
        },
      });

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    this.ensureUserIsActive(user);

    const isPasswordValid =
      await bcrypt.compare(
        currentPassword,
        user.password,
      );

    if (!isPasswordValid) {
      throw new BadRequestException(
        'Incorrect current password',
      );
    }

    const hashedNewPassword =
      await bcrypt.hash(
        newPassword,
        10,
      );

    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        password: hashedNewPassword,
      },
    });

    return {
      message:
        'Password updated successfully',
    };
  }

  // ==========================================
  // REQUEST EMAIL CHANGE
  // ==========================================

  async requestEmailChange(
    userId: string,
    dto: RequestEmailChangeDto,
  ): Promise<{
    message: string;
  }> {
    const newEmail =
      dto.newEmail
        .trim()
        .toLowerCase();

    const user =
      await this.prisma.user.findUnique({
        where: {
          id: userId,
        },
      });

    this.ensureUserExists(user);
    this.ensureUserIsActive(user);

    const currentEmail =
      user.email
        .trim()
        .toLowerCase();

    if (currentEmail === newEmail) {
      throw new BadRequestException(
        'The new email address is the same as your current email address.',
      );
    }

    const existingUser =
      await this.prisma.user.findUnique({
        where: {
          email: newEmail,
        },
      });

    if (
      existingUser &&
      existingUser.id !== userId
    ) {
      throw new ConflictException(
        'That email address is already registered.',
      );
    }

    /*
     * Prevent repeated requests for the same
     * email while the current OTP is still valid.
     */
    if (
      user.pendingEmail &&
      user.emailChangeOtpExpiresAt &&
      user.pendingEmail.toLowerCase() ===
        newEmail &&
      user.emailChangeOtpExpiresAt >
        new Date()
    ) {
      throw new ConflictException(
        'A verification code has already been sent to this email address. Please check your email.',
      );
    }

    const otp =
      this.generateOTP();

    const expiresAt =
      new Date(
        Date.now() + 10 * 60 * 1000,
      );

    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        pendingEmail: newEmail,
        emailChangeOtp: otp,
        emailChangeOtpExpiresAt:
          expiresAt,
      },
    });

    await this.emailService.sendEmailChangeVerificationEmail(
      newEmail,
      otp,
      user.firstName || 'User',
    );

    return {
      message:
        'A verification code has been sent to your new email address.',
    };
  }

  // ==========================================
  // CONFIRM EMAIL CHANGE
  // ==========================================

  async confirmEmailChange(
    userId: string,
    dto: ConfirmEmailChangeDto,
  ): Promise<{
    message: string;
    email: string;
  }> {
    const newEmail =
      dto.newEmail
        .trim()
        .toLowerCase();

    const user =
      await this.prisma.user.findUnique({
        where: {
          id: userId,
        },
      });

    this.ensureUserExists(user);
    this.ensureUserIsActive(user);

    if (!user.pendingEmail) {
      throw new BadRequestException(
        'No email change request is pending.',
      );
    }

    if (
      user.pendingEmail.toLowerCase() !==
      newEmail
    ) {
      throw new BadRequestException(
        'The email address does not match the pending email change.',
      );
    }

    if (
      !user.emailChangeOtp ||
      !user.emailChangeOtpExpiresAt
    ) {
      throw new BadRequestException(
        'The email verification request is invalid or has expired.',
      );
    }

    if (
      user.emailChangeOtp !== dto.otp
    ) {
      throw new BadRequestException(
        'Invalid verification code.',
      );
    }

    if (
      user.emailChangeOtpExpiresAt <
      new Date()
    ) {
      throw new UnauthorizedException(
        'The verification code has expired. Please request a new code.',
      );
    }

    /*
     * Re-check uniqueness immediately before
     * changing the email.
     */
    const existingUser =
      await this.prisma.user.findUnique({
        where: {
          email: newEmail,
        },
      });

    if (
      existingUser &&
      existingUser.id !== userId
    ) {
      throw new ConflictException(
        'That email address is already registered.',
      );
    }

    /*
     * Update the email and clear all
     * email-change verification data.
     */
    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        email: newEmail,
        emailVerified: true,

        pendingEmail: null,
        emailChangeOtp: null,
        emailChangeOtpExpiresAt: null,
      },
    });

    return {
      message:
        'Email address changed successfully. Please sign in again using your new email address.',
      email: newEmail,
    };
  }

  async getProfile(userId: string) {
  const user = await this.prisma.user.findUnique({
    where: { id: userId },
  });

  this.ensureUserExists(user);
  this.ensureUserIsActive(user);

  return {
    id: user.id,
    firstName: user.firstName,
    otherNames: user.otherNames,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    dob: user.dob,
    homeAddress: user.homeAddress,
    state: user.state,
    lga: user.lga,
    profileImage: user.profileImage,
    role: user.role,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async updateProfile(
  userId: string,
  dto: UpdateProfileDto,
) {
  const user = await this.prisma.user.findUnique({
    where: { id: userId },
  });

  this.ensureUserExists(user);
  this.ensureUserIsActive(user);

  const updatedUser = await this.prisma.user.update({
    where: { id: userId },
    data: {
  firstName:
    dto.firstName === undefined
      ? undefined
      : dto.firstName === null
        ? null
        : dto.firstName.trim(),

  otherNames:
    dto.otherNames === undefined
      ? undefined
      : dto.otherNames === null
        ? null
        : dto.otherNames.trim(),

  lastName:
    dto.lastName === undefined
      ? undefined
      : dto.lastName === null
        ? null
        : dto.lastName.trim(),

  phone:
    dto.phone === undefined
      ? undefined
      : dto.phone === null
        ? null
        : dto.phone.trim(),

  dob:
    dto.dob === undefined
      ? undefined
      : dto.dob === null
        ? null
        : new Date(dto.dob),

  homeAddress:
    dto.homeAddress === undefined
      ? undefined
      : dto.homeAddress === null
        ? null
        : dto.homeAddress.trim(),

  state:
    dto.state === undefined
      ? undefined
      : dto.state === null
        ? null
        : dto.state.trim(),

  lga:
    dto.lga === undefined
      ? undefined
      : dto.lga === null
        ? null
        : dto.lga.trim(),

  profileImage:
    dto.profileImage === undefined
      ? undefined
      : dto.profileImage === null
        ? null
        : dto.profileImage.trim(),
},
  });

  return {
    message: 'Profile updated successfully.',
    user: {
      id: updatedUser.id,
      firstName: updatedUser.firstName,
      otherNames: updatedUser.otherNames,
      lastName: updatedUser.lastName,
      email: updatedUser.email,
      phone: updatedUser.phone,
      dob: updatedUser.dob,
      homeAddress: updatedUser.homeAddress,
      state: updatedUser.state,
      lga: updatedUser.lga,
      profileImage: updatedUser.profileImage,
      role: updatedUser.role,
      emailVerified: updatedUser.emailVerified,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
    },
  };
}
}
