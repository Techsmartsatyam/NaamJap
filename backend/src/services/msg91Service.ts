import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { toMsg91Mobile } from '../utils/mobile.js';

interface Msg91Response {
  type?: string;
  message?: string;
}

function assertMsg91Configured() {
  if (!env.msg91AuthKey || !env.msg91OtpTemplateId) {
    throw new AppError(
      'Mobile OTP service is not configured on the server. Set MSG91_AUTH_KEY and MSG91_OTP_TEMPLATE_ID in backend/.env.',
      503,
      'MSG91_NOT_CONFIGURED'
    );
  }
}

export const msg91Service = {
  async sendOtp(e164Mobile: string): Promise<void> {
    assertMsg91Configured();
    const mobile = toMsg91Mobile(e164Mobile);
    const url = new URL('https://control.msg91.com/api/v5/otp');
    url.searchParams.set('template_id', env.msg91OtpTemplateId);
    url.searchParams.set('mobile', mobile);
    url.searchParams.set('otp_expiry', String(env.msg91OtpExpiry));

    const res = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        authkey: env.msg91AuthKey,
        'Content-Type': 'application/json',
      },
    });

    const data = (await res.json().catch(() => ({}))) as Msg91Response;
    if (!res.ok || data.type === 'error') {
      throw new AppError(
        data.message || 'Failed to send OTP via MSG91',
        502,
        'MSG91_SEND_FAILED'
      );
    }
  },

  async resendOtp(e164Mobile: string): Promise<void> {
    assertMsg91Configured();
    const mobile = toMsg91Mobile(e164Mobile);
    const url = new URL('https://control.msg91.com/api/v5/otp/retry');
    url.searchParams.set('mobile', mobile);
    url.searchParams.set('retrytype', 'text');

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        authkey: env.msg91AuthKey,
      },
    });

    const data = (await res.json().catch(() => ({}))) as Msg91Response;
    if (!res.ok || data.type === 'error') {
      throw new AppError(
        data.message || 'Failed to resend OTP via MSG91',
        502,
        'MSG91_RESEND_FAILED'
      );
    }
  },

  async verifyOtp(e164Mobile: string, otp: string): Promise<void> {
    assertMsg91Configured();
    const mobile = toMsg91Mobile(e164Mobile);
    const url = new URL('https://control.msg91.com/api/v5/otp/verify');
    url.searchParams.set('otp', otp);
    url.searchParams.set('mobile', mobile);

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        authkey: env.msg91AuthKey,
      },
    });

    const data = (await res.json().catch(() => ({}))) as Msg91Response;
    if (!res.ok || data.type !== 'success') {
      throw new AppError(
        data.message || 'Invalid or expired OTP',
        401,
        'INVALID_OTP'
      );
    }
  },
};
