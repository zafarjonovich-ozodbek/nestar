import { BadRequestException, Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { Like, MeLiked } from '../../libs/dto/like/like.js';
import { InjectModel } from '@nestjs/mongoose';
import { LikeInput } from '../../libs/dto/like/like.input.js';
import { T } from '../../libs/types/common.js';
import { Message } from '../../libs/enums/common.enum.js';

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
}
