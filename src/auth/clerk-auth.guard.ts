import { type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { type ClerkClient } from '@clerk/backend';
import { authenticateRequest } from '@clerk/express';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { verifyToken } from '@clerk/backend';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import type { Request } from 'express';

@Injectable()
export class ClerkAuthGuard extends AuthGuard('clerk') {
  constructor(
    private reflector: Reflector,
    @Inject('ClerkClient')
    private readonly clerkClient: ClerkClient,
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user: unknown }>();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      return false;
    }
    try {
      const { isSignedIn, token: backendToken } = await authenticateRequest({
        request,
        clerkClient: this.clerkClient,
      });

      if (!isSignedIn) {
        return false;
      }

      const tokenPayload = await verifyToken(backendToken, {
        secretKey: this.configService.get('CLERK_SECRET_KEY'),
      });

      const clerkUser = await this.clerkClient.users.getUser(tokenPayload.sub);

      const userResult = await this.userService.createOrUpdateByExternalId(
        clerkUser.id,
        {
          firstName: clerkUser.firstName || '',
          lastName: clerkUser.lastName || '',
          email: clerkUser.primaryEmailAddress?.emailAddress,
        },
      );

      if (userResult.isErr()) {
        return false;
      }

      request.user = userResult.value;
    } catch (error) {
      console.log(error);
      return false;
    }
    return true;
  }

  private extractTokenFromHeader(
    request: Request & { user: unknown },
  ): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
