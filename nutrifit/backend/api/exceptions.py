"""Custom exception handler for NutriFit API."""

from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
import traceback
import logging

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    
    if response is not None:
        if isinstance(response.data, dict):
            if 'detail' in response.data:
                response.data = {'error': str(response.data['detail'])}
            elif 'non_field_errors' in response.data:
                response.data = {'error': response.data['non_field_errors'][0]}
        return response
    
    logger.error(f"Unhandled exception: {exc}")
    logger.error(traceback.format_exc())
    
    error_detail = str(exc) if settings.DEBUG else 'An unexpected error occurred'
    
    return Response(
        {'error': error_detail},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR
    )
