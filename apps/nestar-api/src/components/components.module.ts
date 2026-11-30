import { Module } from '@nestjs/common'; //@ts-ignore
import { MemberModule } from './member/member.module'; //@ts-ignore
import { PropertyModule } from './property/property.module';

@Module({
	imports: [MemberModule, PropertyModule],
})
export class ComponentsModule {}
