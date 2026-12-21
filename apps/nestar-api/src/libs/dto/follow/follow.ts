import { Field, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';
import { Member, TotalCounter } from '../member/member.js';
import { MeLiked } from '../like/like.js';

@ObjectType()
export class MeFollowed {
	@Field(() => String) //@ts-ignore
	followingId: ObjectId;

	@Field(() => String) //@ts-ignore
	followerId: ObjectId;

	@Field(() => Boolean)
	myFollowing: boolean;
}

// BIZning FOLLOWERlarimz
@ObjectType()
export class Follower {
	@Field(() => String) //@ts-ignore
	_id: ObjectId;

	@Field(() => String) //@ts-ignore
	followingId: ObjectId;

	@Field(() => String) //@ts-ignore
	followerId: ObjectId;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	/** from aggregation **/
	@Field(() => [MeLiked], { nullable: true })
	meLiked?: MeLiked[];

	@Field(() => [MeFollowed], { nullable: true })
	meFollowed?: MeFollowed[];

	@Field(() => Member, { nullable: true })
	followerData?: Member;
}

// FOLLOWING lar
@ObjectType()
export class Following {
	@Field(() => String) //@ts-ignore
	_id: ObjectId;

	@Field(() => String) //@ts-ignore
	followingId: ObjectId;

	@Field(() => String) //@ts-ignore
	followerId: ObjectId;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	/** from aggregation **/
	@Field(() => [MeLiked], { nullable: true })
	meLiked?: MeLiked[];

	@Field(() => [MeFollowed], { nullable: true })
	meFollowed?: MeFollowed[];

	@Field(() => Member, { nullable: true })
	followingData?: Member;
}

// UMUMIY FOLLOWING
@ObjectType()
export class Followings {
	@Field(() => [Following])
	list: Following[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}

// UMUMIY FOLLOWER
@ObjectType()
export class Followers {
	@Field(() => [Follower])
	list: Follower[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
