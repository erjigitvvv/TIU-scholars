import os
from pathlib import Path

try:
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).resolve().parent.parent.parent / '.env')
except ImportError:
    pass

try:
    import dj_database_url
except ImportError:
    dj_database_url = None

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.getenv('DJANGO_SECRET_KEY', 'django-insecure-tiu-scholars-secret-key-change-in-production')

DEBUG = os.getenv('DJANGO_DEBUG', 'True') == 'True'

ALLOWED_HOSTS = ['*']

INSTALLED_APPS = [
    'unfold',
    'unfold.contrib.import_export',
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'import_export',
    'core',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'admin_panel.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'admin_panel.wsgi.application'

_database_url = os.getenv('DATABASE_URL', '').strip()
if _database_url.startswith(('postgres://', 'postgresql://')) and dj_database_url is not None:
    DATABASES = {
        'default': dj_database_url.parse(
            _database_url.split('?')[0],
            conn_max_age=600,
        )
    }
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR.parent / 'prisma' / 'dev.db',
        }
    }

AUTH_PASSWORD_VALIDATORS = [
    { 'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator', },
    { 'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator', },
    { 'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator', },
    { 'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator', },
]

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'Asia/Tashkent'
USE_I18N = True
USE_TZ = True

STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

UNFOLD = {
    "SITE_TITLE": "TIU Scholars ? Control Panel",
    "SITE_HEADER": "TIU Scholars Admin",
    "SITE_SUBHEADER": "Ilmiy salohiyat va ma'lumotlar bazasi boshqaruvi",
    "SITE_URL": "http://localhost:3000/",
    "THEME": "light",
    "DASHBOARD_CALLBACK": "core.dashboard.dashboard_callback",
    "SIDEBAR": {
        "show_search": True,
        "show_all_applications": False,
        "navigation": [
            {
                "title": "Umumiy",
                "separator": True,
                "items": [
                    {"title": "Boshqaruv paneli", "icon": "dashboard", "link": "/admin/"},
                ],
            },
            {
                "title": "Foydalanuvchilar va Tuzilma",
                "separator": True,
                "items": [
                    {"title": "Foydalanuvchilar (RBAC)", "icon": "manage_accounts", "link": "/admin/core/user/"},
                    {"title": "Olimlar profillari", "icon": "school", "link": "/admin/core/scholarprofile/"},
                    {"title": "Fakultetlar", "icon": "apartment", "link": "/admin/core/faculty/"},
                    {"title": "Kafedralar", "icon": "domain", "link": "/admin/core/department/"},
                ],
            },
            {
                "title": "Ilmiy Faoliyat",
                "separator": True,
                "items": [
                    {"title": "Nashrlar", "icon": "menu_book", "link": "/admin/core/publication/"},
                    {"title": "Grant loyihalari", "icon": "work", "link": "/admin/core/grantproject/"},
                    {"title": "Ilmiy rahbarlik", "icon": "supervisor_account", "link": "/admin/core/supervision/"},
                    {"title": "KPI maqsadlari", "icon": "target", "link": "/admin/core/kpitarget/"},
                ],
            },
            {
                "title": "Kommunikatsiya va Tizim",
                "separator": True,
                "items": [
                    {"title": "E?lonlar", "icon": "campaign", "link": "/admin/core/announcement/"},
                    {"title": "Bildirishnomalar", "icon": "notifications", "link": "/admin/core/notification/"},
                    {"title": "Ball sozlamalari", "icon": "tune", "link": "/admin/core/scoringconfig/"},
                    {"title": "Audit jurnali", "icon": "history", "link": "/admin/core/auditlog/"},
                    {"title": "Django Staff & Guruhlar", "icon": "admin_panel_settings", "link": "/admin/auth/user/"},
                ],
            },
        ],
    },
}
