import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { View } from '../../libs/dto/view/view.js';
import { ViewInput } from '../../libs/dto/view/view.input.js';
import { T } from '../../libs/types/common.js';

@Injectable()
export class ViewService {
	constructor(@InjectModel('View') private readonly viewModel: Model<View>) {}

	public async recordView(input: ViewInput): Promise<View | null> {
		const viewExist = await this.checkViewExistence(input);

		// Agar birinchi marta koryotkan bolsa
		if (!viewExist) {
			console.log('- New View Insert -');
			return await this.viewModel.create(input);
		} else return null;
	}

	// "AUTH MEMBER" search qilayotkan "MEMBER"ni 1-ci marta korayotkanligini teskhirish
	public async checkViewExistence(input: ViewInput): Promise<View> {
		const { memberId, viewRefId } = input;
		const search: T = { memberId: memberId, viewRefId: viewRefId };
		return (await this.viewModel.findOne(search).exec()) as View;
	}
}
