import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import axios from 'axios';
import FormData = require('form-data');

type EmailAddressInput = string | string[];

type MailAttachment = {
  fileName: string;
  contentType: string;
  content: Buffer;
};

type SendMailParams = {
  to: EmailAddressInput;
  subject: string;
  html: string;
  text: string;
  cc?: EmailAddressInput;
  bcc?: EmailAddressInput;
  fromEmail?: string;
  fromName?: string;
  attachments?: MailAttachment[];
};

type ZohoTokenResponse = {
  access_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
};

type ZohoUploadedAttachment = {
  storeName: string;
  attachmentName: string;
  attachmentPath: string;
};

type ZohoUploadResponse = {
  status?: {
    code?: number;
    description?: string;
  };
  data?: ZohoUploadedAttachment | ZohoUploadedAttachment[];
};

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly ses: SESv2Client;
  private readonly sesFrom: string;
  private readonly isSesConfigured: boolean;
  private readonly shouldUseZoho: boolean;

  private zohoAccessToken: string | null = null;
  private zohoAccessTokenExpiresAt = 0;

  constructor(private readonly config: ConfigService) {
    this.shouldUseZoho = this.config.get<string>('BYPASS_SES') === 'true';

    const region =
      this.config.get<string>('AWS_REGION') ||
      this.config.get<string>('AWS_S3_REGION');

    const accessKeyId = this.config.get<string>('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.config.get<string>('AWS_SECRET_ACCESS_KEY');
    this.sesFrom = this.config.get<string>('SES_FROM_EMAIL') || '';

    this.isSesConfigured = Boolean(
      region && accessKeyId && secretAccessKey && this.sesFrom,
    );

    if (this.shouldUseZoho) {
      this.ses = new SESv2Client({});
      this.logger.log('SES bypass is enabled. Zoho Mail service will be used.');
      return;
    }

    if (!this.isSesConfigured || !region || !accessKeyId || !secretAccessKey) {
      this.logger.warn(
        'SES is not fully configured. Please set AWS_REGION/AWS_S3_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and SES_FROM_EMAIL.',
      );

      this.ses = new SESv2Client({});
      return;
    }

    this.ses = new SESv2Client({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });

    this.logger.log('SES email service initialized');
  }

  async sendMail(params: SendMailParams): Promise<void> {
    if (this.shouldUseZoho) {
      await this.sendViaZoho(params);
      return;
    }

    await this.sendViaSes(params);
  }

  async sendOtpEmail(
    to: string,
    otp: string,
    expiresInMinutes: number,
  ): Promise<void> {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; line-height: 1.5;">
        <h2>Your verification code</h2>
        <p>Your OTP is:</p>
        <div style="font-size: 28px; font-weight: 700; letter-spacing: 4px;">${otp}</div>
        <p>This code will expire in <b>${expiresInMinutes} minutes</b>.</p>
      </div>
    `;

    const textContent = `Your OTP is ${otp}. It will expire in ${expiresInMinutes} minutes.`;

    await this.sendMail({
      to,
      subject: 'Your verification code',
      html: htmlContent,
      text: textContent,
    });
  }

  async sendPaymentSuccessEmailWithInvoice(params: {
    to: string;
    customerName?: string | null;
    subject: string;
    html: string;
    text: string;
    invoiceFileName: string;
    invoiceBuffer: Buffer;
  }): Promise<void> {
    await this.sendMail({
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
      attachments: [
        {
          fileName: params.invoiceFileName,
          contentType: 'application/pdf',
          content: params.invoiceBuffer,
        },
      ],
    });
  }

  private async sendViaSes(params: SendMailParams): Promise<void> {
    if (!this.isSesConfigured) {
      throw new InternalServerErrorException('SES is not configured properly');
    }

    const fromEmail = params.fromEmail || this.sesFrom;
    const fromName =
      params.fromName ||
      this.config.get<string>('SES_FROM_NAME') ||
      this.config.get<string>('ZOHO_FROM_NAME') ||
      null;

    try {
      this.logger.log(
        `Sending email via SES to ${this.toAddressLog(params.to)}`,
      );

      await this.ses.send(
        new SendEmailCommand({
          FromEmailAddress: this.formatSesFromAddress(fromEmail, fromName),
          Destination: {
            ToAddresses: this.toAddressArray(params.to),
            CcAddresses: this.toAddressArray(params.cc),
            BccAddresses: this.toAddressArray(params.bcc),
          },
          Content: {
            Simple: {
              Subject: {
                Data: params.subject,
              },
              Body: {
                Html: {
                  Data: params.html,
                },
                Text: {
                  Data: params.text,
                },
              },
              Attachments: params.attachments?.map((attachment) => ({
                FileName: attachment.fileName,
                ContentType: attachment.contentType,
                ContentDisposition: 'ATTACHMENT',
                ContentTransferEncoding: 'BASE64',
                RawContent: attachment.content,
              })),
            },
          },
        }),
      );

      this.logger.log(
        `Email sent successfully via SES to ${this.toAddressLog(params.to)}`,
      );
    } catch (error) {
      const message = this.getErrorMessage(error);

      this.logger.error(
        `Failed to send email via SES to ${this.toAddressLog(params.to)}`,
        message,
      );

      throw new InternalServerErrorException(
        `Failed to send email via SES: ${message}`,
      );
    }
  }

  private async sendViaZoho(params: SendMailParams): Promise<void> {
    const accessToken = await this.getZohoAccessToken();
    const mailApiBaseUrl = this.getRequiredConfig('ZOHO_MAIL_API_BASE_URL');
    const accountId = this.getRequiredConfig('ZOHO_ACCOUNT_ID');
    const fromEmail =
      params.fromEmail ||
      this.config.get<string>('ZOHO_FROM_EMAIL') ||
      this.config.get<string>('SES_FROM_EMAIL');

    if (!fromEmail) {
      throw new InternalServerErrorException(
        'ZOHO_FROM_EMAIL or SES_FROM_EMAIL is required.',
      );
    }

    try {
      const uploadedAttachments =
        params.attachments && params.attachments.length > 0
          ? await this.uploadZohoAttachments(accessToken, params.attachments)
          : undefined;

      const payload: Record<string, unknown> = {
        fromAddress: fromEmail,
        toAddress: this.toAddressString(params.to),
        subject: params.subject,
        content: params.html || params.text,
        mailFormat: params.html ? 'html' : 'plaintext',
        encoding: 'UTF-8',
      };

      const ccAddress = this.toAddressString(params.cc);
      const bccAddress = this.toAddressString(params.bcc);

      if (ccAddress) {
        payload.ccAddress = ccAddress;
      }

      if (bccAddress) {
        payload.bccAddress = bccAddress;
      }

      if (uploadedAttachments && uploadedAttachments.length > 0) {
        payload.attachments = uploadedAttachments;
      }

      this.logger.log(
        `Sending email via Zoho to ${this.toAddressLog(params.to)}`,
      );

      await axios.post(
        `${this.trimTrailingSlash(mailApiBaseUrl)}/api/accounts/${accountId}/messages`,
        payload,
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Zoho-oauthtoken ${accessToken}`,
          },
        },
      );

      this.logger.log(
        `Email sent successfully via Zoho to ${this.toAddressLog(params.to)}`,
      );
    } catch (error) {
      const message = this.getErrorMessage(error);

      this.logger.error(
        `Failed to send email via Zoho to ${this.toAddressLog(params.to)}`,
        message,
      );

      throw new InternalServerErrorException(
        `Failed to send email via Zoho: ${message}`,
      );
    }
  }

  private async uploadZohoAttachments(
    accessToken: string,
    attachments: MailAttachment[],
  ): Promise<ZohoUploadedAttachment[]> {
    const mailApiBaseUrl = this.getRequiredConfig('ZOHO_MAIL_API_BASE_URL');
    const accountId = this.getRequiredConfig('ZOHO_ACCOUNT_ID');

    const form = new FormData();

    for (const attachment of attachments) {
      form.append('attach', attachment.content, {
        filename: attachment.fileName,
        contentType: attachment.contentType || 'application/octet-stream',
        knownLength: attachment.content.length,
      });
    }

    const contentLength = await this.getFormContentLength(form);

    const headers: Record<string, string | number> = {
      ...(form.getHeaders() as Record<string, string>),
      Accept: 'application/json',
      Authorization: `Zoho-oauthtoken ${accessToken}`,
    };

    if (contentLength !== undefined) {
      headers['Content-Length'] = contentLength;
    }

    try {
      const response = await axios.post<ZohoUploadResponse>(
        `${this.trimTrailingSlash(
          mailApiBaseUrl,
        )}/api/accounts/${accountId}/messages/attachments`,
        form,
        {
          params: {
            uploadType: 'multipart',
            isInline: false,
          },
          headers,
          maxBodyLength: Infinity,
          maxContentLength: Infinity,
        },
      );

      const uploadData = response.data.data;
      const uploadedItems = Array.isArray(uploadData)
        ? uploadData
        : uploadData
          ? [uploadData]
          : [];

      if (uploadedItems.length === 0) {
        throw new InternalServerErrorException(
          `Zoho attachment upload failed: ${JSON.stringify(response.data)}`,
        );
      }

      return uploadedItems.map((item, index) => {
        if (!this.isZohoUploadedAttachment(item)) {
          const fileName = attachments[index]?.fileName || 'unknown file';

          throw new InternalServerErrorException(
            `Zoho attachment upload response is invalid for ${fileName}: ${JSON.stringify(
              item,
            )}`,
          );
        }

        return {
          storeName: item.storeName,
          attachmentName: item.attachmentName,
          attachmentPath: item.attachmentPath,
        };
      });
    } catch (error) {
      const message = this.getErrorMessage(error);

      this.logger.error('Failed to upload Zoho attachment', message);

      throw new InternalServerErrorException(
        `Failed to upload Zoho attachment: ${message}`,
      );
    }
  }

  private async getFormContentLength(
    form: FormData,
  ): Promise<number | undefined> {
    return new Promise((resolve) => {
      form.getLength((error: Error | null, length: number) => {
        if (error) {
          this.logger.warn(
            `Unable to calculate Zoho attachment content length: ${error.message}`,
          );

          resolve(undefined);
          return;
        }

        resolve(length);
      });
    });
  }

  private async getZohoAccessToken(): Promise<string> {
    const now = Date.now();

    if (this.zohoAccessToken && this.zohoAccessTokenExpiresAt > now + 60_000) {
      return this.zohoAccessToken;
    }

    const accountsBaseUrl = this.getRequiredConfig('ZOHO_ACCOUNTS_BASE_URL');
    const clientId = this.getRequiredConfig('ZOHO_CLIENT_ID');
    const clientSecret = this.getRequiredConfig('ZOHO_CLIENT_SECRET');
    const refreshToken = this.getRequiredConfig('ZOHO_REFRESH_TOKEN');

    try {
      const response = await axios.post<ZohoTokenResponse>(
        `${this.trimTrailingSlash(accountsBaseUrl)}/oauth/v2/token`,
        null,
        {
          params: {
            refresh_token: refreshToken,
            client_id: clientId,
            client_secret: clientSecret,
            grant_type: 'refresh_token',
          },
        },
      );

      if (!response.data.access_token) {
        throw new InternalServerErrorException(
          response.data.error_description ||
            response.data.error ||
            'Zoho did not return an access token.',
        );
      }

      const expiresInSeconds = response.data.expires_in || 3600;

      this.zohoAccessToken = response.data.access_token;
      this.zohoAccessTokenExpiresAt =
        now + Math.max(expiresInSeconds - 60, 60) * 1000;

      return response.data.access_token;
    } catch (error) {
      const message = this.getErrorMessage(error);

      this.logger.error('Failed to refresh Zoho access token', message);

      throw new InternalServerErrorException(
        `Failed to refresh Zoho access token: ${message}`,
      );
    }
  }

  private getRequiredConfig(key: string): string {
    const value = this.config.get<string>(key)?.trim();

    if (!value) {
      throw new InternalServerErrorException(`${key} is not configured.`);
    }

    return value;
  }

  private toAddressArray(value?: EmailAddressInput): string[] | undefined {
    if (!value) {
      return undefined;
    }

    if (Array.isArray(value)) {
      return value.map((item) => item.trim()).filter(Boolean);
    }

    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  private toAddressString(value?: EmailAddressInput): string | undefined {
    return this.toAddressArray(value)?.join(',');
  }

  private toAddressLog(value: EmailAddressInput): string {
    return this.toAddressArray(value)?.join(', ') || 'unknown recipient';
  }

  private formatSesFromAddress(email: string, name?: string | null): string {
    const safeName = name?.replace(/["\r\n]/g, '').trim();

    if (!safeName) {
      return email;
    }

    return `"${safeName}" <${email}>`;
  }

  private trimTrailingSlash(value: string): string {
    return value.replace(/\/+$/, '');
  }

  private isZohoUploadedAttachment(
    value: unknown,
  ): value is ZohoUploadedAttachment {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const record = value as Record<string, unknown>;

    return (
      typeof record.storeName === 'string' &&
      typeof record.attachmentName === 'string' &&
      typeof record.attachmentPath === 'string'
    );
  }

  private getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
      const responseData = error.response?.data;

      if (responseData) {
        return typeof responseData === 'string'
          ? responseData
          : JSON.stringify(responseData);
      }

      return error.message;
    }

    if (error instanceof Error) {
      return error.message;
    }

    return 'Unknown error';
  }
}
