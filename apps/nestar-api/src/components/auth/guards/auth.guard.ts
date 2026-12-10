import { BadRequestException, CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service.js';
import { Message } from '../../../libs/enums/common.enum.js';

@Injectable()
export class AuthGuard implements CanActivate {
	constructor(private authService: AuthService) {}

	// @ts-ignore
	// "CONTEXT.req"ni qo'lga ovolyapmiz
	async canActivate(context: ExecutionContext | any): Promise<boolean> {
		console.info('--- @guard() Authentication [AuthGuard] ---');

		// GraphQL req.ni handle qilyapmiz
		if (context.contextType === 'graphql') {
			const request = context.getArgByIndex(2).req;

			// "req.header.bearerToken" ni qolga olyapmiz
			const bearerToken = request.headers.authorization;
			if (!bearerToken) throw new BadRequestException(Message.TOKEN_NOT_EXIST);

			console.log('bearerToken:', bearerToken);
			const token = bearerToken.split(' ')[1], // "TOKEN" 'Bearer' so'zi bilan keladi, "TOKEN"ni ozini ajratib olyapmiz
				authMember = await this.authService.verifyToken(token); // verifyTokenda "TOKEN" yaroqliligini check qiladi, agar yaroqli bo'lsa "AuthGuards" orqali 'updateMember' ishka tushadi
			if (!authMember) throw new UnauthorizedException(Message.NOT_AUTHENTICATED);

			console.log('memberNick[auth] =>', authMember.memberNick);
			request.body.authMember = authMember; // req.+body.+ Auth memberni data'larini yuklayapmiz

			return true;
		}

		// description => http, rpc, gprs and etc are ignored
	}
}
