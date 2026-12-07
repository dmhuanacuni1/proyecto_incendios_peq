"""Controladores de los reportes operativos (bajas y atención por estación)."""

from flask import jsonify, request, Response

from app.services import reportes_atencion_archivos, reportes_atencion_service


class ErrorModulo(Exception):
    def __init__(self, mensaje, campo=None, codigo=400):
        super().__init__(mensaje)
        self.mensaje = mensaje
        self.campo = campo
        self.codigo = codigo


def atencion_estaciones():
    try:
        datos = reportes_atencion_service.consultar(request.args)
    except Exception as exc:
        if hasattr(exc, "mensaje"):
            return jsonify({"error": exc.mensaje, "campo": getattr(exc, "campo", None)}), getattr(exc, "codigo", 400)
        raise

    formato = str(request.args.get("formato", "")).strip().lower()
    if formato in ("pdf", "excel", "xlsx"):
        es_excel = formato in ("excel", "xlsx")
        contenido = (
            reportes_atencion_archivos.generar_excel(datos, datos["filtros"])
            if es_excel
            else reportes_atencion_archivos.generar_pdf(datos, datos["filtros"])
        )
        return Response(
            contenido,
            mimetype=(
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                if es_excel
                else "application/pdf"
            ),
            headers={
                "Content-Disposition": (
                    'attachment; filename="reporte_atencion_estaciones.xlsx"'
                    if es_excel
                    else 'attachment; filename="reporte_atencion_estaciones.pdf"'
                ),
                "Cache-Control": "no-store",
            },
        )
    return jsonify(datos)
