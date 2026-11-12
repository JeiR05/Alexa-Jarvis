# 🦦 Proyecto OTTER v2.0: Control Total de tu PC mediante IA (Alexa + Gemini 1.5 Flash + Visión + Modo Live)

Bienvenido al repositorio del **Proyecto OTTER v2.0**. Este sistema transforma cualquier dispositivo con Amazon Alexa en un asistente inteligente avanzado conectado en tiempo real a una PC con Windows. 

A diferencia de las asistentes de voz tradicionales, este sistema integra **Gemini 1.5 Flash**, **memoria conversacional continua**, **capacidad de visión (ojos en la pantalla)**, **telemetría de hardware**, **cierre forzado de procesos/ventanas (taskkill y Alt+F4)** y **soporte para lanzadores de videojuegos complejos (Riot, Epic Games, Steam)**.

---

## 🌟 Características Avanzadas

1. **Memoria Conversacional Continua:**
   * Mantiene el hilo y contexto de las órdenes anteriores (hasta 12 turnos en memoria RAM).
   * Puedes decir *"Abre YouTube"* y luego *"Busca tutoriales de Node.js"*, y recordará el contexto.
   * Auto-reseteo tras 10 minutos de inactividad o con el comando *"Reiniciar conversación"*.

2. **Modo Conversación Fluida / Práctica (Estilo Gemini Live):**
   * Conversación de tú a tú sin tener que decir "Alexa" a cada frase.
   * Al responder, Alexa mantiene el micrófono abierto (`reprompt`) para que continúes hablando de inmediato.
   * Soporta **práctica de idiomas** (ej. inglés), debates o consultas técnicas.
   * Cierre dinámico automático cuando te despides (*"Adiós"*, *"Eso es todo"*, *"Descansa"*).

3. **Visión en Tiempo Real (Ojos en tu PC):**
   * Cuando preguntas por lo que se ve en la pantalla (*"¿Qué error hay en la pantalla?"*, *"¿Qué estoy viendo?"* o *"¿Terminó la descarga?"*), JARVIS toma una captura ultraligera y se la entrega a Gemini para que la analice visualmente.

4. **Telemetría de Hardware:**
   * Consulta en tiempo real de uso de CPU, memoria RAM y almacenamiento en discos al preguntar *"¿Cómo está el rendimiento de mi compu?"*.

5. **Lanzador Inteligente de Juegos y Aplicaciones:**
   * Soporta protocolos nativos para juegos que no son simples `.exe`:
     * **Valorant / LoL:** A través del cliente de Riot (`RiotClientServices.exe`).
     * **Fortnite:** Mediante el protocolo URI de Epic Games (`com.epicgames.launcher://apps/Fortnite?action=launch`).
     * **Steam:** Lanzamiento directo mediante IDs de Steam (`steam://rungameid/<id>`).
     * **Apps cotidianas:** Discord, Spotify, VS Code, navegadores, terminales, WhatsApp, etc.

6. **Respuestas en Formato JSON Garantizado:**
   * Configuración nativa `responseMimeType: "application/json"` de Gemini para evitar cualquier fallo de parseo o delimitadores Markdown.

---

## 🏗️ Arquitectura del Sistema

```
[ Usuario habla ]
       │
       ▼
 [ Amazon Echo ]  (Captura la voz)
       │
       ▼
 [ AWS Lambda ]  (index.js en Alexa Console)
       │ (Túnel HTTPS seguro: Cloudflare / ngrok)
       ▼
 [ PC Local: Node.js (server.js en puerto 3000) ]
       ├── ¿Requiere visión? ──► Captura de pantalla en memoria
       ├── ¿Requiere telemetría? ──► Métricas de CPU / RAM / Discos
       ├── ¿Juegos / Apps complejas? ──► Protocolos URI y Riot/Epic
       └── Historial activo ──► Gemini 1.5 Flash (Google AI Studio)
       │
       ▼
 [ Resolución JSON ] ──► Ejecución en Windows (CMD / PowerShell)
       │
       ▼
 [ Retorno a Alexa ] ──► Habla la respuesta y mantiene el micrófono abierto (Modo Live)
```

---

## 🛠️ Instalación y Puesta en Marcha

### 1. Variables de Entorno
Crea o edita el archivo [.env](file:///c:/Users/Administrado/Desktop/ALEXA/.env):
```env
PORT=3000
GEMINI_API_KEY=tu_clave_de_google_ai_studio
```

### 2. Instalación de Dependencias
```bash
npm install
```

### 3. Iniciar el Servidor Local
```bash
node server.js
```
O utiliza el script automatizado [start_jarvis.bat](file:///c:/Users/Administrado/Desktop/ALEXA/start_jarvis.bat).

---

## 📡 Configuración en la Consola de Alexa

1. **Interaction Model:**
   * En **Build > Interaction Model > JSON Editor**, pega el contenido de [alexa-skill/interactionModel.json](file:///c:/Users/Administrado/Desktop/ALEXA/alexa-skill/interactionModel.json) y pulsa **Save** y **Build Model**.
2. **Código Lambda:**
   * En la pestaña **Code**, copia el contenido de [alexa-skill/index.js](file:///c:/Users/Administrado/Desktop/ALEXA/alexa-skill/index.js).
   * Modifica `PC_BASE_URL` con tu enlace de Cloudflare Tunnel.
   * Pulsa **Deploy**.
