import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Policies } from '../iam/authorization/decorators/policies.decorator';
import { AuthType } from '../iam/authentication/enums/auth-type.enum';
import { Auth } from '../iam/authentication/decorators/auth.decorator';
import { EmailDomainPolicy } from '../iam/authorization/policies';

@Auth(AuthType.Bearer, AuthType.ApiKey)
@Controller('users')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Policies(new EmailDomainPolicy('example.com'))
  @Get()
  findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
      },
    });
  }
}
