import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Follower, Followings } from '../../libs/dto/follow/follow.js';
import { MemberService } from '../member/member.service.js';

@Injectable()
export class FollowService {
	constructor(
		@InjectModel('Follow') private readonly followModel: Model<Follower | Followings>,
		private memberService: MemberService,
	) {}
}
