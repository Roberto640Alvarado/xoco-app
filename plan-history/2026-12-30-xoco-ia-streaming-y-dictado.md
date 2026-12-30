# Xoco IA: texto en streaming, dictado con micrófono y botón de detener

## Objetivo
Que el chat de Xoco IA se sienta como Gemini o ChatGPT: la respuesta aparece mientras se escribe, se puede dictar en vez de escribir, y "Detener" es un cuadrado como en esos chats.

## Cambios realizados
- `types/ai-chat.types.ts`: evento `delta` y bloque de texto `live`.
- `hooks/use-xoco-chat.ts`: cada `delta` agranda el último texto. El `text` del final lo reemplaza sin volver a animarlo.
- `hooks/use-dictation.ts`: graba con MediaRecorder (webm u mp4, según el navegador; hasta 10 min), manda el audio a `POST /ai-chat/voice/dictation` y devuelve el texto. Avisa en español si se niega el micrófono, si no hay micrófono o si no se escuchó nada.
- `components/dictation-button.tsx`: micrófono en el campo de mensaje. Al grabar muestra punto rojo, tiempo, X (descartar) y ✓ (pasar a texto); mientras transcribe, un indicador de carga. No aparece si el navegador no puede grabar.
- `xoco-chat-view.tsx` y `report-chat-panel.tsx` (Pizarra semanal): micrófono junto a enviar. "Detener" pasa a ser un cuadrado redondeado sin fondo. Lo dictado se agrega al final de lo escrito, para revisarlo antes de enviar.
- `api/ai-voice.api.ts`: `transcribeDictation`.

## Razones del cambio
Respuestas largas (archivos de miles de filas) fallaban por tiempo, y la persona no veía nada hasta el final de cada paso. El dictado lo pidió el usuario, con la imagen del campo de mensaje (micrófono y cuadrado de detener).

## Resultado final
tsc limpio y eslint sin avisos en `features/ai-xoco`. Requiere desplegar también xoco-api (evento `delta` y endpoint de dictado).
