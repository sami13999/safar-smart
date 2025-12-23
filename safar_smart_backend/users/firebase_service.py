import firebase_admin
from firebase_admin import credentials, messaging
from django.conf import settings
import os

# Initialize Firebase App once
if not firebase_admin._apps:
    # Path to the JSON file you downloaded in Step 0
    cred_path = os.path.join(settings.BASE_DIR, 'config', 'serviceAccountKey.json')
    try:
        cred = credentials.Certificate(cred_path)
        firebase_admin.initialize_app(cred)
        print("Firebase Initialized Successfully")
    except Exception as e:
        print(f"Warning: Firebase credentials not found at {cred_path}. Notifications won't work.")

def send_push_notification(token, title, body, data=None):
    if not token:
        return
    
    try:
        message = messaging.Message(
            notification=messaging.Notification(
                title=title,
                body=body,
            ),
            data=data or {},
            token=token,
        )
        response = messaging.send(message)
        print('Successfully sent message:', response)
    except Exception as e:
        print('Error sending message:', e)

def send_multicast_notification(tokens, title, body, data=None):
    # Send to multiple users (e.g. all trip members)
    valid_tokens = [t for t in tokens if t]
    if not valid_tokens:
        return

    try:
        message = messaging.MulticastMessage(
            notification=messaging.Notification(
                title=title,
                body=body,
            ),
            data=data or {},
            tokens=valid_tokens,
        )
        response = messaging.send_multicast(message)
        print(f'{response.success_count} messages were sent successfully')
    except Exception as e:
        print('Error sending multicast:', e)