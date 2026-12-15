import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { InferSchemaType, Model } from 'mongoose';
import type PropertySchema from '../../schemas/Property.model.js';
import { MemberService } from '../member/member.service.js';
import { PropertyInput } from '../../libs/dto/property/property.input.js';
import { Message } from '../../libs/enums/common.enum.js';
import { Property } from '../../libs/dto/property/property.js';

@Injectable()
export class PropertyService {
	constructor(
		@InjectModel('Property') private readonly propertyModel: Model<null>,
		private readonly memberService: MemberService,
	) {}

	public async createProperty(input: PropertyInput): Promise<Property> {
		try {
			const result = await this.propertyModel.create(input);
			console.log('executed createProperty');
			// Increase memberProperties
			//@ts-ignore
			await this.memberService.memberStatsEditor({ _id: result.memberId, targetKey: 'memberProperties', modifier: 1 });
			return result;
		} catch (err) {
			console.error('Error, Service.Model:', err);
			throw new BadRequestException(Message.CREATE_FAILED);
		}
	}
}
