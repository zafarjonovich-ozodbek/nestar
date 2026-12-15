import { Field, InputType, Int } from '@nestjs/graphql';
import { IsIn, IsNotEmpty, IsOptional, Length, Min } from 'class-validator';
import { MemberAuthType, MemberStatus, MemberType } from '../../enums/member.enum.js';
import { availableAgentSorts, availableMemberSorts } from '../../config.js';
import { Direction } from '../../enums/common.enum.js';

// Birinchin "SIGNUP" bolishda kiritiladigan datalar
@InputType()
export class MemberInput {
	@IsNotEmpty()
	@Length(3, 12)
	@Field(() => String)
	memberNick: string;

	@IsNotEmpty()
	@Length(5, 12)
	@Field(() => String)
	memberPassword: string;

	@IsNotEmpty()
	@Field(() => String)
	memberPhone: string;

	@IsOptional()
	@Field(() => MemberType, { nullable: true })
	memberType?: MemberType;

	@IsOptional()
	@Field(() => MemberAuthType, { nullable: true })
	memberAuthType?: MemberAuthType;
}

//  "LOGIN" bolishda kiritiladigan datalar
@InputType()
export class LoginInput {
	@IsNotEmpty()
	@Length(3, 12)
	@Field(() => String)
	memberNick: string;

	@IsNotEmpty()
	@Length(5, 12)
	@Field(() => String)
	memberPassword: string;
}

// Agentlarni 'TEXT' orqali "SEARCH" qilamiz
@InputType()
class AISearch {
	@IsOptional()
	@Field(() => String, { nullable: true })
	text?: string;
}

@InputType()
export class AgentsInquiry {
	// PAGINATION
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	// Xarbir PAGEda nechtaligi
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;

	// Qanday "SORT" qila olish
	@IsOptional()
	@IsIn(availableAgentSorts) // => config.ts
	@Field(() => String, { nullable: true })
	sort?: string;

	// ASC va DESC
	@IsOptional()
	@Field(() => Direction, { nullable: true }) // => common.ts
	direction?: Direction;

	// TEXT orqali SEARCH qilamiz
	@IsNotEmpty()
	@Field(() => AISearch) // =>
	search: AISearch;
}

@InputType()
class MISearch {
	@IsOptional()
	@Field(() => MemberStatus, { nullable: true })
	memberStatus?: MemberStatus;

	@IsOptional()
	@Field(() => MemberType, { nullable: true })
	memberType?: MemberType;

	@IsOptional()
	@Field(() => String, { nullable: true })
	text?: string;
}

@InputType()
export class MembersInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@IsIn(availableMemberSorts)
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@IsNotEmpty()
	@Field(() => MISearch)
	search: MISearch;
}
