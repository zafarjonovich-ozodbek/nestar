import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Member, Members } from '../../libs/dto/member/member.js';
import { AgentsInquiry, LoginInput, MemberInput, MembersInquiry } from '../../libs/dto/member/member.input.js';
import { MemberStatus, MemberType } from '../../libs/enums/member.enum.js';
import { Direction, Message } from '../../libs/enums/common.enum.js';
import { AuthService } from '../auth/auth.service.js';
import { MemberUpdate } from '../../libs/dto/member/member.update.js';
import { ViewService } from '../view/view.service.js';
import { StatisticModifier, T } from '../../libs/types/common.js';
import { ViewGroup } from '../../libs/enums/view.enum.js';
import { LikeInput } from '../../libs/dto/like/like.input.js';
import { LikeGroup } from '../../libs/enums/like.enum.js';
import { LikeService } from '../like/like.service.js';
import { Follower, Following, MeFollowed } from '../../libs/dto/follow/follow.js';

@Injectable()
export class MemberService {
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		@InjectModel('Follow') private readonly followModel: Model<Follower | Following>,
		private authService: AuthService,
		private viewService: ViewService,
		private likeService: LikeService,
	) {}

	public async signup(input: MemberInput): Promise<Member> {
		// Hashing Password
		input.memberPassword = await this.authService.hashPassword(input.memberPassword);

		try {
			const result = await this.memberModel.create(input);

			// Authentication via Token
			result.accessToken = await this.authService.createToken(result);
			return result;
		} catch (err) {
			//@ts-ignore
			console.log('Error , service model', err.message);
			throw new BadRequestException(Message.USED_MEMBER_NICK_OR_PHONE);
		}
	}

	public async login(input: LoginInput): Promise<Member> {
		try {
			const { memberNick, memberPassword } = input;
			const response = await this.memberModel.findOne({ memberNick: memberNick }).select('+memberPassword').exec();

			if (!response || response.memberStatus === MemberStatus.DELETE) {
				throw new InternalServerErrorException(Message.NO_MEMBER_NICK);
			} else if (response.memberStatus === MemberStatus.BLOCK) {
				throw new InternalServerErrorException(Message.BLOCKED_USER);
			}

			// COMPARING PASSWORD
			// //@ts-ignore
			const isMatch = await this.authService.comparePasswords(input.memberPassword, response.memberPassword);

			if (!isMatch) throw new InternalServerErrorException(Message.WRONG_PASSWORD);

			// AUTHENTICATION
			response.accessToken = await this.authService.createToken(response);

			return response;
		} catch (err) {
			console.log('ERROR on login service model', err);
			throw new BadRequestException(err);
		}
	}

	public async updateMember(memberId: ObjectId, input: MemberUpdate): Promise<Member> {
		//@ts-ignore
		const result: Member = await this.memberModel
			.findByIdAndUpdate({ _id: memberId, memberStatus: MemberStatus.ACTIVE }, input, { new: true })
			.exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

		result.accessToken = await this.authService.createToken(result); // update qilganda memberning "TOKEN"iham ozgarishi kerak, bolmasa "TOKEN" ozgarmasdan eski datalarni qaytaradi
		return result;
	}

	public async getMember(memberId: ObjectId, targetId: ObjectId): Promise<Member> {
		const search: T = { _id: targetId, memberStatus: { $in: [MemberStatus.ACTIVE, MemberStatus.BLOCK] } }; // search qilsa faqat shu statusdagilar chiqsin deyapmiz

		const targetMember = await this.memberModel.findOne(search).lean<Member | null>().exec();
		if (!targetMember) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		if (memberId) {
			// record view
			const viewInput = { memberId: memberId, viewRefId: targetId, viewGroup: ViewGroup.MEMBER };
			const newView = await this.viewService.recordView(viewInput);

			// increace memberView +1
			if (newView) {
				await this.memberModel.findByIdAndUpdate(search, { $inc: { memberViews: 1 } }, { new: true }).exec();
				targetMember.memberViews++;
			}

			// MeLiked
			const likeInput = { memberId: memberId, likeRefId: targetId, likeGroup: LikeGroup.MEMBER };
			targetMember.meLiked = await this.likeService.checkLikeExistence(likeInput);

			// MeFollowed
			targetMember.meFollowed = await this.checkSubscription(memberId, targetId);
		}

		return targetMember;
	}

	private async checkSubscription(followerId: ObjectId, followingId: ObjectId): Promise<MeFollowed[]> {
		const result = await this.followModel.findOne({ followingId: followingId, followerId: followerId }).exec();
		return result ? [{ followingId: followingId, followerId: followerId, myFollowing: true }] : [];
	}

	public async getAgents(memberId: ObjectId, input: AgentsInquiry): Promise<Members> /* Member.ts => Members*/ {
		const { text } = input.search; // qanday "SEARCH" qilishni qolga olyapmiz
		const match: T = { memberType: MemberType.AGENT, memberStatus: MemberStatus.ACTIVE }; // ACTIVE AGENTS
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC }; // Default "SORT" mexanizmi

		if (text) match.memberNick = { $regex: new RegExp(text, 'i') };
		console.log('match:', match);

		const result = await this.memberModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					// FACET - 1ta Aggregate ichida birnechta "PIPELINE" xosil qilsak boladi
					$facet: {
						list: [{ $skip: (input.page - 1) * input.limit }, { $limit: input.limit }], // 1- PIPELINE: paginationda 'SKIP' jarayoni
						metaCounter: [{ $count: 'total' }], // 2- PIPELINE: umumit "AGENT"lar
					},
				},
			])
			.exec();
		console.log('result:', result);
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		console.log('result:', result);
		return result[0]; // nega [0]? Aggregateda datalar objectda qaytmaslik uchun
	}

	public async likeTargetMember(memberId: ObjectId, likeRefId: ObjectId): Promise<Member> {
		//@ts-ignore
		const target: Member = await this.memberModel.findOne({ _id: likeRefId, memberStatus: MemberStatus.ACTIVE }).exec();
		if (!target) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		const input: LikeInput = {
			memberId: memberId,
			likeRefId: likeRefId,
			likeGroup: LikeGroup.MEMBER,
		};

		/** LIKE TOGGLE via like serviceModel */
		const modifier: number = await this.likeService.toggleLike(input);
		const result = await this.memberStatsEditor({ _id: likeRefId, targetKey: 'memberLikes', modifier: modifier });

		if (!result) throw new InternalServerErrorException(Message.SOMETHING_WENT_WRONG);
		return result;
	}

	/** ADMIN */

	public async getAllMembersByAdmin(input: MembersInquiry): Promise<Members> {
		const { memberStatus, memberType, text } = input.search;
		const match: T = {};
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		if (memberStatus) match.memberStatus = memberStatus;
		if (memberType) match.memberType = memberType;
		if (text) match.memberNick = { $regex: new RegExp(text, 'i') };
		console.log('match:', match);

		const result = await this.memberModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						list: [{ $skip: (input.page - 1) * input.limit }, { $limit: input.limit }],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		console.log('result:', result);
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		return result[0];
	}

	public async updateMemberByAdmin(input: MemberUpdate): Promise<Member> {
		//@ts-ignore
		const result: Member = await this.memberModel.findOneAndUpdate({ _id: input._id }, input, { new: true }).exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);
		return result;
	}

	public async memberStatsEditor(input: StatisticModifier): Promise<Member> {
		const { _id, targetKey, modifier } = input;

		const result = await this.memberModel
			.findByIdAndUpdate({ _id }, { $inc: { [targetKey]: modifier } }, { new: true })
			.exec();

		if (!result) throw new InternalServerErrorException('memberStatsEditor error');
		return result;
	}
}
