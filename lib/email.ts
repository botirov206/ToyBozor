import { Resend } from "resend";

function getResend() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not set");
  }
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendOTPEmail(email: string, otp: string): Promise<void> {
  const resend = getResend();
  const { error } = await resend.emails.send({
    from: "To'yxona <noreply@mail.toybozor.kahoot.uz>",
    to: email,
    subject: "Emailingizni tasdiqlang — OTP kodi",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: auto;">
        <h2>Tasdiqlash kodi</h2>
        <p>Quyidagi kodni kiriting:</p>
        <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; padding: 16px; background: #f4f4f4; text-align: center; border-radius: 8px;">
          ${otp}
        </div>
        <p style="color: #888; margin-top: 16px;">Kod 10 daqiqa davomida amal qiladi.</p>
      </div>
    `,
  });
  if (error) {
    throw new Error(`Resend error: ${error.message}`);
  }
}
