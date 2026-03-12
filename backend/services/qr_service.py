import qrcode
import io
import base64

def generate_session_qr(session_id: str) -> str:
    """
    Generate a base64-encoded PNG QR code for a session check-in.
    The QR code contains a JSON payload with the session ID.
    In a real app, this should include a signed/rotating token for security.
    """
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    # Payload for student mobile app/web scan
    data = f'{{"action": "checkin", "session_id": "{session_id}"}}'
    qr.add_data(data)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")
    
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
    
    return f"data:image/png;base64,{img_str}"
