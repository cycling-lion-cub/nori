import { Inject, UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { LoginGuard, LoginUser } from '#guards';
import { parseArgs } from '../common/parse-args.js';
import { User } from '../users/user.model.js';
import { UsersService } from '../users/users.service.js';
import { GoogleTokenService } from './google-token.service.js';
import {
  clearSessionCookie,
  readSessionToken,
  setSessionCookie,
} from './session-cookie.js';
import { SessionService } from './session.service.js';

const MAX_NAME_LENGTH = 30;

const loginArgsSchema = z.object({ idToken: z.string().min(1) });

const updateMyNameArgsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(MAX_NAME_LENGTH)
    // DB의 글자 칸에 쓸 수 없는 문자라 넘기면 서버 오류가 난다.
    .refine((name) => !name.includes('\0')),
});

@Resolver(() => User)
export class AuthResolver {
  constructor(
    @Inject(GoogleTokenService)
    private readonly googleToken: GoogleTokenService,
    @Inject(UsersService) private readonly usersService: UsersService,
    @Inject(SessionService) private readonly sessionService: SessionService,
  ) {}

  @Query(() => User, {
    nullable: true,
    description: '로그인한 회원. 비회원이면 null',
  })
  me(@Context('req') req: Request): Promise<User | null> {
    return this.sessionService.findUser(readSessionToken(req));
  }

  @Mutation(() => User, { description: 'Google 계정으로 로그인한다.' })
  async login(
    @Args('idToken', { type: () => String, description: 'Google ID 토큰' })
    idToken: string,
    @Context('res') res: Response,
  ): Promise<User> {
    const args = parseArgs(loginArgsSchema, { idToken });
    const profile = await this.googleToken.verify(args.idToken);
    const user = await this.usersService.saveGoogleUser(profile);
    setSessionCookie(res, await this.sessionService.create(user.id));
    return user;
  }

  @Mutation(() => Boolean, {
    description: '지금 쓰는 기기에서 로그아웃한다. 비회원이 불러도 성공이다.',
  })
  async logout(
    @Context('req') req: Request,
    @Context('res') res: Response,
  ): Promise<boolean> {
    const token = readSessionToken(req);
    if (token) await this.sessionService.delete(token);
    clearSessionCookie(res);
    return true;
  }

  // LoginGuard에 필요한 AuthModule이 UsersModule을 쓰므로, users가 아니라 여기에 둔다.
  @Mutation(() => User, { description: '로그인한 회원의 이름을 고친다.' })
  @UseGuards(LoginGuard)
  updateMyName(
    @LoginUser() user: User,
    @Args('name', {
      type: () => String,
      description: `앞뒤 공백을 빼고 1자부터 ${MAX_NAME_LENGTH}자까지`,
    })
    name: string,
  ): Promise<User> {
    const args = parseArgs(updateMyNameArgsSchema, { name });
    return this.usersService.updateName(user.id, args.name);
  }

  @Mutation(() => Boolean, {
    description: '로그인한 회원을 탈퇴시키고 모든 기기에서 로그아웃한다.',
  })
  @UseGuards(LoginGuard)
  async deleteMyAccount(
    @LoginUser() user: User,
    @Context('res') res: Response,
  ): Promise<boolean> {
    await this.usersService.delete(user.id);
    clearSessionCookie(res);
    return true;
  }
}
