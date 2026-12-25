# Recibos unificados Implementation Plan

**Goal:** Agrupar liquidaciones del mismo cliente, sucursal y fecha sin duplicar deuda ni cobros.
**Architecture:** Metadatos de agrupación en el recibo original; documento consolidado derivado de fuentes vigentes. Reutilizar Cobranza, impresión, html2canvas y abonos.
**Tech Stack:** HTML/JS existente y pruebas Node/Playwright.
**Spec:** docs/superpowers/specs/2026-12-25-recibos-unificados-design.md

- [ ] Pruebas rojas: selección, suma exacta por entregas, fecha/sucursal/cliente, originales, anulación y ampliación.
- [ ] Implementar validación, agrupación, vista previa y confirmación, integración en Recibos/Cobranza, exportación y abono.
- [ ] Pruebas de lógica y recorrido móvil ficticio. Ejecutar suite, registrar fallas o bloqueos.
- [ ] Revisar diff y subir rama independiente, sin integrar ni desplegar.
- [x] Reproducir discrepancia de Cuaderno con una tanda confirmada y otra pendiente; validar la segunda por separado; al confirmar ambas, mostrar los totales de las dos y permitir unificarlas desde el Cuaderno.
