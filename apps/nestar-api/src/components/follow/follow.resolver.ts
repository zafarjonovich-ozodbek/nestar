import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { FollowService } from './follow.service.js';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { AuthMember } from '../auth/decorators/authMember.decorator.js';
import { FollowInquiry } from '../../libs/dto/follow/follow.input.js';
import { Follower, Followers, Followings } from '../../libs/dto/follow/follow.js';
import type { ObjectId } from 'mongoose';
import { shapeIntoMongoObjectId } from '../../libs/config.js';
import { WithoutGuard } from '../auth/guards/without.guard.js';

@Resolver()
export class FollowResolver {
	constructor(private readonly followService: FollowService) {}

	@UseGuards(AuthGuard)
	@Mutation(() => Follower)
	public async subscribe(
		@Args('input') input: string, // biz FOLLOWING BOLISHNI xoxlagan memberning Datasi
		@AuthMember('_id') memberId: ObjectId, // FOLLOW BOLMOQChi memberning ID
	): Promise<Follower> {
		console.log('MUtstion, subscribe');
		const followingId = shapeIntoMongoObjectId(input);
		return await this.followService.subscribe(memberId, followingId);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Follower)
	public async unsubscribe(
		@Args('input') input: string, // biz UNFOLLOWING BOLISHNI xoxlagan memberning Datasi
		@AuthMember('_id') memberId: ObjectId, // UNFOLLOW qilmoqchi memberning ID
	): Promise<Follower> {
		console.log('MUtstion, unsubscribe');
		const followingId = shapeIntoMongoObjectId(input);
		return await this.followService.unsubscribe(memberId, followingId);
	}

	@UseGuards(WithoutGuard)
	@Query(() => Followings)
	public async getMemberFollowings(
		@Args('input') input: FollowInquiry,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Followings> {
		console.log('Query, getMemberFollowing');
		const { followerId } = input.search;
		input.search.followerId = shapeIntoMongoObjectId(followerId);
		return await this.followService.getMemberFollowings(memberId, input);
	}

	@UseGuards(WithoutGuard)
	@Query(() => Followers)
	public async getMemberFollowers(
		@Args('input') input: FollowInquiry,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Followers> {
		console.log('Query, getMemberFollowers');
		const { followingId } = input.search;
		input.search.followingId = shapeIntoMongoObjectId(followingId);
		return await this.followService.getMemberFollowers(memberId, input);
	}
}
