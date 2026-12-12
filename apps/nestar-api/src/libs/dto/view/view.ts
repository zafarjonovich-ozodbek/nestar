import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { ObjectId } from 'mongoose';
import { ViewGroup } from '../../enums/view.enum.js';

@ObjectType()
export class View {
	@Field(() => String)
	_id: ObjectId;

	// Nimalarni View qila olishimiz: 'MEMBER' "ARTICLE", "PROPERTY"
	@Field(() => ViewGroup)
	viewGroup: ViewGroup;

	// Nimani tomosha qilayotkanimiz, osha tomosha qilingan narsani "ID" kelib joylashadi
	@Field(() => String)
	viewRefId: ObjectId;

	// Kim tomosha qilayotkani
	@Field(() => String)
	memberId: ObjectId;

	@Field(() => Date)
	createdAt?: Date;

	@Field(() => Date)
	updatedAt?: Date;
}
