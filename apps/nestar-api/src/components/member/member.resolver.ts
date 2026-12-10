import { Mutation, Resolver, Query, Args } from '@nestjs/graphql';
import { MemberService } from './member.service.js';
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input.js';
import { Member } from '../../libs/dto/member/member.js';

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

	// Authenticated
	@Mutation(() => String)
	public async updateMember(): Promise<string> {
		console.log('Mutation: updateMember');
		return this.memberService.updateMember();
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
