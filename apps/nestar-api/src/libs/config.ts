import { ObjectId } from 'bson';

// Agentlarni nima orqali "SORT" qila olisshni kirityapmiz
export const availableAgentSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews', 'memberRank'];
// Memberlarni nima orqali "SORT" qila olisshni kirityapmiz
export const availableMemberSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews'];
export const availableOptions = ['propertyBarter', 'propertyRent'];
export const availablePropertySorts = [
	'createdAt',
	'updatedAt',
	'propertyLikes',
	'propertyViews',
	'propertyRank',
	'propertyPrice',
];
export const availableBoardArticleSorts = ['createdAt', 'updatedAt', 'articleLikes', 'articleViews'];
export const availableCommentSorts = ['createdAt, updatedAt'];

// IMAGE CONFIGURATION (config.js)
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import { T } from './types/common.js';

export const validMimeTypes = ['image/png', 'image/jpg', 'image/jpeg'];
export const getSerialForImage = (filename: string) => {
	const ext = path.parse(filename).ext;
	return uuidv4() + ext;
};

export const shapeIntoMongoObjectId = (target: any) => {
	return typeof target === 'string' ? new ObjectId(target) : target;
};

// ASOSIY MAQSAD: login qilgan member qaysi obyektlarga like bosganini aniqlash(member, property, article)
export const lookupAuthMemberLiked = (memberId: T, targetRefId: string = '$_id') => {
	return {
		$lookup: {
			from: 'likes', // dan qidiradi

			// Local Variable'lar: faqat "memberId" tegishli likelarni ajratishimiz kerak.
			let: {
				localLikeRefId: targetRefId, //Like bosilgan Object ning IDsi
				localMemberId: memberId, //Login qilgan odamning IDsi
				localMyFavorite: true, //Agar like topilsa, natijaga qo‘shish uchun true qiymatini tayyorlab qo‘yadi.
			},
			pipeline: [
				{
					// Filter qiladi
					$match: {
						// Aggregation expression orqali solishtirish imkonini beradi: Local Variable dagi
						$expr: {
							// $eq(solishtirish): 1) rostdan shu "Object"ga like bosilganmi?? | 2) rostdan o'sha "memberId" orqali like bosilganmi??
							$and: [{ $eq: ['$likeRefId', '$$localLikeRefId'] }, { $eq: ['$memberId', '$$localMemberId'] }],
						},
					},
				},
				{
					//Qaysi datalarni olib qolish, qaysilarini olib tashlashni belgilash.
					$project: {
						_id: 0, //Like collectiondagi ID ni olib tashla.
						memberId: 1, //Kim like bosganini olib qol.
						likeRefId: 1, //Qaysi Objectga like bosilganini olib qol.
						myFavorite: '$$localMyFavorite', //Yangi myFavorite maydonini yarat va let ichidagi true qiymatini ber.
					},
				},
			],
			as: 'meLiked',
		},
	};
};

interface LookupAuthMemberFollowed {
	followerId: T;
	followingId: string;
}
//login qilgan member boshqa memberga follow bosganmi yoki yo‘qmi, shuni aniqlaydi.
export const lookupAuthMemberFollowed = (input: LookupAuthMemberFollowed) => {
	const { followerId, followingId } = input;
	return {
		$lookup: {
			from: 'follows',
			let: {
				localFollowerId: followerId,
				localFollowingId: followingId,
				localMyFavorite: true,
			},
			pipeline: [
				{
					$match: {
						$expr: {
							$and: [{ $eq: ['$followerId', '$$localFollowerId'] }, { $eq: ['$followingId', '$$localFollowingId'] }],
						},
					},
				},
				{
					$project: {
						_id: 0,
						followerId: 1,
						followingId: 1,
						myFollowing: '$$localMyFavorite',
					},
				},
			],
			as: 'meFollowed',
		},
	};
};

export const lookupMember = {
	$lookup: {
		from: 'members',
		localField: 'memberId',
		foreignField: '_id',
		as: 'memberData',
	},
};

export const lookupFollowingData = {
	$lookup: {
		from: 'members',
		localField: 'followingId',
		foreignField: '_id',
		as: 'followingData',
	},
};

export const lookupFollowerData = {
	$lookup: {
		from: 'members',
		localField: 'followerId',
		foreignField: '_id',
		as: 'followerData',
	},
};

export const lookupFavorite = {
	$lookup: {
		from: 'members',
		localField: 'favoriteProperty.memberId',
		foreignField: '_id',
		as: 'favoriteProperty.memberData',
	},
};

export const lookupVisit = {
	$lookup: {
		from: 'members',
		localField: 'visitedProperty.memberId',
		foreignField: '_id',
		as: 'visitedProperty.memberData',
	},
};
