import { Field, ObjectType } from '@nestjs/graphql';
import { LikeGroup } from '../../enums/like.enum.js';
import { ObjectId } from 'mongoose';

// men osha "TARGET" ga "LIKE" boskanmanmi yoqmi check qilishda...
@ObjectType()
export class MeLiked {
	@Field(() => String) //@ts-ignore
	memberId: ObjectId;

	@Field(() => String) //@ts-ignore
	likeRefId: ObjectId;

	@Field(() => Boolean)
	myFavorite: boolean;
}

// LIKE bosilganda xosil boladigan "KEYS"
@ObjectType()
export class Like {
	@Field(() => String) //@ts-ignore
	_id: ObjectId;

	@Field(() => LikeGroup)
	likeGroup: LikeGroup;

	@Field(() => String) //@ts-ignore
	likeRefId: ObjectId;

	@Field(() => String) //@ts-ignore
	memberId: ObjectId;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}
