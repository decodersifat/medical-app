import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ContactUsController } from './contact-us.controller';
import { ContactUsService } from './contact-us.service';
import { MailService } from 'src/common/services/mail.service';

@Module({
  imports: [ConfigModule],
  controllers: [ContactUsController],
  providers: [ContactUsService, MailService],
  exports: [ContactUsService],
})
export class ContactUsModule {}
