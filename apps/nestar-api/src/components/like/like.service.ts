import { BadRequestException, Injectable } from '@nestjs/common';
import { Model, ObjectId } from 'mongoose';
import { Like, MeLiked } from '../../libs/dto/like/like.js';
import { InjectModel } from '@nestjs/mongoose';
import { LikeInput } from '../../libs/dto/like/like.input.js';
import { T } from '../../libs/types/common.js';
import { Message } from '../../libs/enums/common.enum.js';
import { OrdinaryInquiry } from '../../libs/dto/property/property.input.js';
import type { Properties, Property } from '../../libs/dto/property/property.js';
import { LikeGroup } from '../../libs/enums/like.enum.js';
import { lookupFavorite } from '../../libs/config.js';

@Injectable()
export class LikeService {
	constructor(@InjectModel('Like') private readonly likeModel: Model<Like>) {}

	public async toggleLike(input: LikeInput): Promise<number> {
		const search: T = { memberId: input.memberId, likeRefId: input.likeRefId },
			exist = await this.likeModel.findOne(search).exec();
		let modifier = 1;

		// agar oldin "LIKE" boskan xolatida
		if (exist) {
			await this.likeModel.findOneAndDelete(search).exec();
			modifier = -1;

			// 1-marta "LIKE" bosish xolatida
		} else {
			try {
				await this.likeModel.create(input);
			} catch (err) {
				//@ts-ignore
				console.log('ERROR, Service.model:', err.message);
				throw new BadRequestException(Message.CREATE_FAILED);
			}
		}

		console.log(`- Like modifier: ${modifier} - `);
		return modifier;
	}

	public async checkLikeExistence(input: LikeInput): Promise<MeLiked[]> {
		const { memberId, likeRefId } = input;
		const result = await this.likeModel.findOne({ memberId: memberId, likeRefId: likeRefId }).exec();
		return result ? [{ memberId: memberId, likeRefId: likeRefId, myFavorite: true }] : [];
	}

	// ASOSIY MAQSAD: Login qilgan member like bosgan propertylar to'plamini olib berish.
	public async getFavoriteProperties(memberId: ObjectId, input: OrdinaryInquiry): Promise<Properties> {
		const { page, limit } = input;
		const match: T = { likeGroup: LikeGroup.PROPERTY, memberId: memberId };

		const data: T = await this.likeModel
			.aggregate([
				{ $match: match },
				{ $sort: { updatedAt: -1 } },
				{
					//Vazifasi — like bosilgan propertyning ma’lumotlarini olib kelish.
					$lookup: {
						from: 'properties',
						localField: 'likeRefId',
						foreignField: '_id',
						as: 'favoriteProperty',
					},
				},
				{ $unwind: '$favoriteProperty' },
				{
					$facet: {
						// Vazifasi — propertyni yaratgan agentning ma’lumotlarini olib kelish.
						list: [
							{ $skip: (page - 1) * limit },
							{ $limit: limit },
							lookupFavorite, // favoriteProperty.memberData
							{ $unwind: '$favoriteProperty.memberData' },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();

		const result: Properties = { list: [], metaCounter: data[0].metaCounter }; //@ts-ignore
		result.list = data[0].list.map((ele) => ele.favoriteProperty); // Like boskan Objectlar ichidan aynan property ni tanlab olib beradi
		return result;
	}
}
