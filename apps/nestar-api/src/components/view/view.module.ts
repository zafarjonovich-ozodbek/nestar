import { Module } from '@nestjs/common';
import { ViewService } from './view.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import ViewSchema from '../../schemas/View.model.js';

@Module({
	imports: [MongooseModule.forFeature([{ name: 'View', schema: ViewSchema }])], //View Schema module
	providers: [ViewService],
	exports: [ViewService], // View Service module
})
export class ViewModule {}
