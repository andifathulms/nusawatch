"""Local development settings."""
from .base import *  # noqa: F401,F403

DEBUG = True

ALLOWED_HOSTS = ["*"]

# Allow all origins in local dev for convenience
CORS_ALLOW_ALL_ORIGINS = True

# Run Celery tasks eagerly in dev if no broker is available.
CELERY_TASK_ALWAYS_EAGER = os.environ.get("CELERY_EAGER", "False").lower() in (  # noqa: F405
    "1",
    "true",
    "yes",
)
