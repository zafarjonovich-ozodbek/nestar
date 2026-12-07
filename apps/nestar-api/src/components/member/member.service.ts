import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Member } from '../../libs/dto/member/member.js';
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input.js';
import { MemberStatus } from '../../libs/enums/member.enum.js';
import { Message } from '../../libs/enums/common.enum.js';

@Injectable()
export class MemberService {
	constructor(@InjectModel('Member') private readonly memberModel: Model<Member>) {}

	public async signup(input: MemberInput): Promise<Member> {
		// TODO: Hash Password

		try {
			const result = await this.memberModel.create(input);

			// TODO: Authentication via Token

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
			const result = await this.memberModel.findOne({ memberNick: memberNick }).select('+memberPassword').exec();

			if (!result || result.memberStatus === MemberStatus.DELETE) {
				throw new InternalServerErrorException(Message.NO_MEMBER_NICK);
			} else if (result.memberStatus === MemberStatus.BLOCK) {
				throw new InternalServerErrorException(Message.BLOCKED_USER);
			}

			// BSCRYPT COMPARING PASSWORD

			const isMatch = memberPassword === result.memberPassword;

			if (!isMatch) throw new InternalServerErrorException(Message.WRONG_PASSWORD);

			return result;
		} catch (err) {
			console.log('ERROR on login service model', err);
			throw new BadRequestException(err);
		}
	}

	public async updateMember(): Promise<string> {
		return 'updateMember executed!';
	}

	public async getMember(): Promise<string> {
		return 'getMember executed!';
	}
}
