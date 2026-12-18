# Conectar MCP: Gemini

## Objetivo
Agregar Gemini como tercer asistente en Xoco IA → Conectar MCP.

## Cambios realizados
- `features/ai-xoco/components/gemini-icon.tsx`: logo multicolor de Gemini (SVG con máscara y filtros; ids únicos con `useId`).
- `features/ai-xoco/lib/connector-content.ts`: `AssistantKey` incluye `gemini` y sus 4 pasos (Settings → Connected Apps → Add a custom app → iniciar sesión → usar con @).
- `mcp-connector-view.tsx`: portada "Claude, ChatGPT o Gemini", opción Gemini en el selector y texto de "Quién y cómo".

## Razones del cambio
La API ya acepta el registro OAuth dinámico de Gemini (redirect de Google); faltaba la guía en el panel.

## Resultado final
El selector muestra Claude / ChatGPT / Gemini. La nota de Gemini aclara las restricciones actuales de Google: EE. UU., mayores de 18, cuenta personal y Gemini en inglés.
