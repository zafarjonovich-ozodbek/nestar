import { Mutation, Resolver, Query, Args } from '@nestjs/graphql';
import { MemberService } from './member.service.js';
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input.js';
import { Member } from '../../libs/dto/member/member.js';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { AuthMember } from '../auth/decorators/authMember.decorator.js';
import type { ObjectId } from 'mongoose';

@Resolver()
export class MemberResolver {
	constructor(private readonly memberService: MemberService) {}

	@Mutation(() => Member)
	public async signup(@Args('input') input: MemberInput): Promise<Member> {
		console.log('signup');
		console.log('INPUT:', input);
		return this.memberService.signup(input);
	}

	@Mutation(() => Member)
	public async login(@Args('input') input: LoginInput): Promise<Member> {
		console.log('login');
		console.log('LOGININPUT:', input);
		return this.memberService.login(input);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => String) // Authenticated bolgan userning data'larini olish uchuun "CUSTOM PARAM DECORATOR"dan foydalanyapmiz
	public async updateMember(@AuthMember('_id') memberId: ObjectId): Promise<string> {
		// agar qaysidur "DATA"sigina kerak bolsa [ @AuthMember("data") data: type ] shunaqa qilsak boladi "Param"da
		console.log('Mutation: updateMember');
		return this.memberService.updateMember();
	}

	@UseGuards(AuthGuard)
	@Query(() => String) // Authenticated bolgan userning data'larini olish uchuun "CUSTOM PARAM DECORATOR"dan foydalanyapmiz
	public async checkAuth(@AuthMember('memberNick') memberNick: string): Promise<string> {
		console.log('memberNick', memberNick);
		return `Hi ${memberNick}`;
	}

	@Query(() => String)
	public async getMember(): Promise<string> {
		console.log('Query: getMember');
		return this.memberService.getMember();
	}

	//** ADMIN */

	//Authorization: ADMIN
	@Mutation(() => Member)
	public async getAllMembersByAdmin(@Args('input') input: LoginInput): Promise<string> {
		return this.memberService.getAllMembersByAdmin();
	}

	//Authorization: ADMIN
	@Mutation(() => Member)
	public async updateMembersByAdmin(@Args('input') input: LoginInput): Promise<string> {
		return this.memberService.updateMembersByAdmin();
	}
}
