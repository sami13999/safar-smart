from django.contrib import admin
from django.urls import path, include
from django.conf import settings # [NEW] Import settings
from django.conf.urls.static import static # [NEW] Import static helper

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('users.urls')),
]

# [NEW] This block tells Django to serve media files during development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)