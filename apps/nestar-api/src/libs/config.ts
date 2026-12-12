import { ObjectId } from 'bson';

// Agentlarni nima orqali "SORT" qila olisshni kirityapmiz
export const availableAgentSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews', 'memberRank'];

// Memberlarni nima orqali "SORT" qila olisshni kirityapmiz
export const availableMemberSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews'];

export const shapeIntoMongoObjectId = (target: any) => {
	return typeof target === 'string' ? new ObjectId(target) : target;
};
