import os
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail

def send_notification_email(to_email: str, subject: str, content: str):
    """
    Send an email notification using SendGrid.
    Requires SENDGRID_API_KEY environment variable.
    """
    api_key = os.getenv("SENDGRID_API_KEY")
    if not api_key:
        print(f"[SKIP] Email to {to_email} skipped - SENDGRID_API_KEY not set.")
        return False

    message = Mail(
        from_email='notifications@attendx.edu',
        to_emails=to_email,
        subject=subject,
        html_content=content)
    
    try:
        sg = SendGridAPIClient(api_key)
        response = sg.send(message)
        return True
    except Exception as e:
        print(f"[ERROR] Email send failed: {e}")
        return False
