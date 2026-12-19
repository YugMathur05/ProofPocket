
import { Resend } from "resend";

export const sendPasswordResetEmail = async (email, resetUrl) => {
    const apiKey = process.env.RESEND_API_KEY;
    const sender = process.env.MAIL_FROM;

    if (!apiKey || !sender) {
        throw new Error("Resend email configuration is missing");
    }

    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
        from: sender,
        to: email,
        subject: "Reset your ProofPocket password",
        text: `You requested a password reset for your ProofPocket account.

Open this link to reset your password:
${resetUrl}

This link expires in 15 minutes.

If you did not request this, you can safely ignore this email.`,
        html: `
            <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#202124">
                <h2>Reset your ProofPocket password</h2>

                <p>We received a request to reset your account password.</p>

                <p>
                    <a href="${resetUrl}"
                       style="display:inline-block;padding:12px 20px;background:#2563eb;color:white;text-decoration:none;border-radius:6px">
                        Reset Password
                    </a>
                </p>

                <p>This link expires in <strong>15 minutes</strong>.</p>

                <p>If you did not request this, you can safely ignore this email.</p>

                <hr />

                <small>ProofPocket — Verified handovers. Clear accountability.</small>
            </div>
        `
    });

    if (error) {
        console.error("Resend email delivery failed:", error.message);
        throw new Error("Unable to send password reset email");
    }

    return data;
};
