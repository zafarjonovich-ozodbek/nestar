import { Mutation, Resolver, Query, Args } from '@nestjs/graphql';
import { MemberService } from './member.service.js';
import { AgentsInquiry, LoginInput, MemberInput } from '../../libs/dto/member/member.input.js';
import { Member, Members } from '../../libs/dto/member/member.js';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { AuthMember } from '../auth/decorators/authMember.decorator.js';
import type { ObjectId } from 'mongoose';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { MemberUpdate } from '../../libs/dto/member/member.update.js';
import { shapeIntoMongoObjectId } from '../../libs/config.js';
import { WithoutGuard } from '../auth/guards/without.guard.js';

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
	@Query(() => String)
	public async checkAuth(@AuthMember('memberNick') memberNick: string): Promise<string> {
		console.log('memberNick', memberNick);
		return `Hi ${memberNick}`;
	}

	@Roles(MemberType.USER, MemberType.AGENT)
	@UseGuards(RolesGuard)
	@Query(() => String)
	public async checkAuthRoles(@AuthMember() authMember: Member): Promise<string> {
		console.log('Query: checkAuthRoles');
		return `Hi ${authMember.memberNick}, you are ${authMember.memberType} (memberId: ${authMember._id})`;
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Member) // Authenticated bolgan userning data'larini olish uchuun "CUSTOM PARAM DECORATOR"dan foydalanyapmiz
	public async updateMember(
		@Args('input') input: MemberUpdate,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Member> {
		// agar qaysidur "DATA"sigina kerak bolsa [ @AuthMember("data") data: type ] shunaqa qilsak boladi "Param"da
		console.log('Mutation: updateMember'); //@ts-ignore
		delete input._id;
		return this.memberService.updateMember(memberId, input);
	}

	@UseGuards(WithoutGuard)
	@Query(() => Member)
	public async getMember(@Args('memberId') input: string, @AuthMember('_id') memberId: ObjectId): Promise<Member> {
		console.log('Query: getMember:');
		const targetId = shapeIntoMongoObjectId(input);
		return this.memberService.getMember(memberId, targetId);
	}

	@UseGuards(WithoutGuard)
	@Query(() => Members)
	public async getAgents(@Args('input') input: AgentsInquiry, @AuthMember('_id') memberId: ObjectId): Promise<Members> {
		console.log('Query: getAgents'); //@ts-ignore
		return this.memberService.getAgents(memberId, input);
	}

	//** ADMIN */
	//Authorization: ADMIN

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Mutation(() => String)
	public async getAllMembersByAdmin(@AuthMember() authMember: Member): Promise<string> {
		console.log('authMember.memberType:', authMember.memberType);
		return this.memberService.getAllMembersByAdmin();
	}

	//Authorization: ADMIN
	@Mutation(() => Member)
	public async updateMembersByAdmin(@Args('input') input: LoginInput): Promise<string> {
		return this.memberService.updateMembersByAdmin();
	}
}
