import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { generateSecret, generateURI, verify } from 'otplib';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class OtpAuthenticationService {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  generateSecret(accountLabel: string) {
    const secret = generateSecret();

    const appName = this.configService.getOrThrow<string>('TFA_APP_NAME');

    const uri = generateURI({
      issuer: appName,
      label: accountLabel,
      secret,
    });

    return { uri, secret };
  }

  async verifyCode(code: string, secret: string): Promise<boolean> {
    const result = await verify({
      token: code,
      secret,
    });

    return result.valid;
  }

  async enableTfaForUser(userId: string, secret: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        tfaSecret: secret,
        isTfaEnabled: true,
      },
    });
  }
}
