from email.message import EmailMessage
import html
import logging
import smtplib
from typing import Optional

from app.core.config import settings

logger = logging.getLogger("shopease.email")


def _send_email(to_email: str, subject: str, html_body: str, text_body: str) -> bool:
    """Send an email via SMTP when SMTP_ENABLED=true; fail gracefully on SMTP errors."""
    smtp_user = settings.SMTP_USER.strip()
    smtp_password = settings.SMTP_PASSWORD.strip().replace(" ", "")

    if not settings.SMTP_ENABLED or not smtp_user or not smtp_password:
        logger.info("SMTP disabled/unconfigured. Email to %s | Subject: %s", to_email, subject)
        return False

    from_email = settings.SMTP_FROM_EMAIL.strip() or smtp_user
    if settings.SMTP_HOST == "smtp.gmail.com" and from_email == "noreply@shopease.com":
        from_email = smtp_user

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{from_email}>"
    msg["To"] = to_email
    msg.set_content(text_body)
    msg.add_alternative(html_body, subtype="html")

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
            server.ehlo()
            if settings.SMTP_USE_TLS:
                server.starttls()
                server.ehlo()
            server.login(smtp_user, smtp_password)
            server.send_message(msg)
        return True
    except (smtplib.SMTPException, OSError) as exc:
        logger.warning("Failed to send email to %s via SMTP: %s", to_email, exc)
        return False


def send_activation_email(to_email: str, full_name: str, token: str) -> Optional[str]:
    """Send account activation email and return dev preview URL when SMTP fails or is disabled."""
    activation_url = f"{settings.FRONTEND_URL.rstrip('/')}/verify-email?token={token}"
    safe_name = html.escape(full_name)
    subject = f"Activate your {settings.APP_NAME} account"
    text_body = (
        f"Hi {full_name},\n\n"
        f"Welcome to {settings.APP_NAME}! Please activate your account using the link below:\n"
        f"{activation_url}\n\n"
        f"This link expires in {settings.VERIFICATION_TOKEN_EXPIRE_HOURS} hours.\n"
    )
    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #faf7f2; color: #1c1917; border: 1px solid #e5dec9; border-radius: 12px;">
      <h2 style="color: #0f3d3e; margin-top: 0;">Welcome to {html.escape(settings.APP_NAME)}, {safe_name}</h2>
      <p>Thank you for registering. Please verify your email address to activate your account and start shopping.</p>
      <p style="margin: 26px 0;">
        <a href="{activation_url}" style="background: #0f3d3e; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 999px; font-weight: bold;">
          Activate Account
        </a>
      </p>
      <p style="font-size: 13px; color: #57534e;">This activation link expires in {settings.VERIFICATION_TOKEN_EXPIRE_HOURS} hours.</p>
    </div>
    """
    sent = _send_email(to_email, subject, html_body, text_body)
    if not sent and settings.DEBUG:
        return activation_url
    return None


def send_password_reset_email(to_email: str, full_name: str, token: str) -> Optional[str]:
    """Send password reset email and return dev preview URL when SMTP fails or is disabled."""
    reset_url = f"{settings.FRONTEND_URL.rstrip('/')}/reset-password?token={token}"
    safe_name = html.escape(full_name)
    subject = f"Reset your {settings.APP_NAME} password"
    text_body = (
        f"Hi {full_name},\n\n"
        f"We received a request to reset your {settings.APP_NAME} password. Use the link below:\n"
        f"{reset_url}\n\n"
        f"This link expires in {settings.RESET_TOKEN_EXPIRE_MINUTES} minutes.\n"
    )
    html_body = f"""
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #faf7f2; color: #1c1917; border: 1px solid #e5dec9; border-radius: 12px;">
      <h2 style="color: #0f3d3e; margin-top: 0;">Password Reset Request</h2>
      <p>Hi {safe_name}, click the button below to choose a new password for your {html.escape(settings.APP_NAME)} account.</p>
      <p style="margin: 26px 0;">
        <a href="{reset_url}" style="background: #c85a32; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 999px; font-weight: bold;">
          Reset Password
        </a>
      </p>
      <p style="font-size: 13px; color: #57534e;">If you did not request this, you can safely ignore this email. Link expires in {settings.RESET_TOKEN_EXPIRE_MINUTES} minutes.</p>
    </div>
    """
    sent = _send_email(to_email, subject, html_body, text_body)
    if not sent and settings.DEBUG:
        return reset_url
    return None
