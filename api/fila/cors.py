"""CORS: permite que o front-end (outra origem/porta) consuma a API pelo navegador.

Só as origens listadas em CORS_ALLOWED_ORIGINS recebem permissão (nada de "*").
O navegador envia antes uma requisição de verificação (preflight, método OPTIONS) para
PUT, PATCH, DELETE e corpo JSON; ela é respondida aqui, sem chegar às views.
"""
from django.conf import settings
from django.http import HttpResponse

METODOS = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
CABECALHOS = "Content-Type"


class CorsMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        origem = request.headers.get("Origin")
        permitida = origem is not None and origem in settings.CORS_ALLOWED_ORIGINS

        eh_preflight = (request.method == "OPTIONS" and origem is not None
                        and "Access-Control-Request-Method" in request.headers)
        resposta = HttpResponse(status=204) if eh_preflight else self.get_response(request)

        if permitida:
            resposta["Access-Control-Allow-Origin"] = origem
            resposta["Vary"] = "Origin"
            resposta["Access-Control-Expose-Headers"] = "Location"
            if eh_preflight:
                resposta["Access-Control-Allow-Methods"] = METODOS
                resposta["Access-Control-Allow-Headers"] = CABECALHOS
                resposta["Access-Control-Max-Age"] = "600"
        return resposta
