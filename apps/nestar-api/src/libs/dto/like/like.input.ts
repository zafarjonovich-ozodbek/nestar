import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty } from 'class-validator';
import { ObjectId } from 'mongoose';
import { LikeGroup } from '../../enums/like.enum.js';

@InputType()
export class LikeInput {
	@IsNotEmpty()
	@Field(() => String) //@ts-ignore
	memberId: ObjectId; // kim "LIKE" bosyapti

	@IsNotEmpty()
	@Field(() => String) //@ts-ignore
	likeRefId: ObjectId; // like bosilayotkan "TARGET"

	@IsNotEmpty()
	@Field(() => LikeGroup)
	likeGroup: LikeGroup; // "LIKE GROUP"
}
