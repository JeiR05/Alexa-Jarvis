require('dotenv').config();
const express = require('express');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const si = require('systeminformation');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());

// Clave de API de Google Gemini (desde .env o variable de entorno)
const GEMINI_KEY = process.env.GEMINI_API_KEY || 'TU_API_KEY_DE_GEMINI';
const genAI = new GoogleGenerativeAI(GEMINI_KEY);

// -------------------------------------------------------------
// 🎮 DICCIONARIO INTELIGENTE DE JUEGOS Y APLICACIONES
// -------------------------------------------------------------
// Maneja protocolos específicos (Riot, Epic Games, Steam, etc.)
const APP_REGISTRY = {
    // Juegos Riot
    'valorant': {
        cmd: 'start "" "C:\\Riot Games\\Riot Client\\RiotClientServices.exe" --launch-product=valorant --launch-patchline=live',
        fallback: 'start riotclient:'
    },
    'league of legends': {
        cmd: 'start "" "C:\\Riot Games\\Riot Client\\RiotClientServices.exe" --launch-product=league_of_legends --launch-patchline=live',
        fallback: 'start riotclient:'
    },
    'lol': {
        cmd: 'start "" "C:\\Riot Games\\Riot Client\\RiotClientServices.exe" --launch-product=league_of_legends --launch-patchline=live',
        fallback: 'start riotclient:'
    },

    // Juegos Epic Games
    'fortnite': {
        cmd: 'start com.epicgames.launcher://apps/Fortnite?action=launch',
        fallback: 'start com.epicgames.launcher:'
    },
    'epic games': {
        cmd: 'start com.epicgames.launcher:'
    },

    // Steam y Juegos Populares
    'steam': { cmd: 'start steam:' },
    'counter strike': { cmd: 'start steam://rungameid/730' },
    'cs2': { cmd: 'start steam://rungameid/730' },
    'dota': { cmd: 'start steam://rungameid/570' },
    'dota 2': { cmd: 'start steam://rungameid/570' },
    'rust': { cmd: 'start steam://rungameid/252490' },
    'apex': { cmd: 'start steam://rungameid/1172470' },
    'apex legends': { cmd: 'start steam://rungameid/1172470' },

    // Aplicaciones cotidianas
    'discord': { cmd: 'start discord:' },
    'spotify': { cmd: 'start spotify:' },
    'vs code': { cmd: 'code' },
    'visual studio code': { cmd: 'code' },
    'code': { cmd: 'code' },
    'whatsapp': { cmd: 'start whatsapp:' },
    'telegram': { cmd: 'start telegram:' },
    'chrome': { cmd: 'start chrome' },
    'zen': { cmd: 'start zen' },
    'navegador': { cmd: 'start chrome' },
    'edge': { cmd: 'start msedge' },
    'calculadora': { cmd: 'calc' },
    'bloc de notas': { cmd: 'notepad' },
    'administrador de tareas': { cmd: 'start taskmgr' },
    'terminal': { cmd: 'start wt' },
    'cmd': { cmd: 'start cmd' }
};

// -------------------------------------------------------------
// 🧠 MEMORIA CONVERSACIONAL (Contexto Continuo)
// -------------------------------------------------------------
let conversationHistory = [];
let lastInteractionTimestamp = Date.now();
const MEMORY_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutos de inactividad para reiniciar contexto

function checkAndRefreshMemory() {
    if (Date.now() - lastInteractionTimestamp > MEMORY_TIMEOUT_MS) {
        console.log('🔄 Memoria conversacional reseteada por tiempo de inactividad.');
        conversationHistory = [];
    }
    lastInteractionTimestamp = Date.now();
}

// -------------------------------------------------------------
// 👁️ VISIÓN: CAPTURA DE PANTALLA PARA GEMINI
// -------------------------------------------------------------
function takeScreenshotBase64() {
    return new Promise((resolve) => {
        const tmpPath = path.join(os.tmpdir(), `jarvis_screen_${Date.now()}.jpg`);
        // PowerShell script para capturar la pantalla principal
        const psScript = `
        Add-Type -AssemblyName System.Windows.Forms;
        Add-Type -AssemblyName System.Drawing;
        $Screen = [System.Windows.Forms.Screen]::PrimaryScreen;
        $Bitmap = New-Object System.Drawing.Bitmap $Screen.Boun0ds.Width, $Screen.Bounds.Height;
        $Graphics = [System.Drawing.Graphics]::FromImage($Bitmap);
        $Graphics.CopyFromScreen($Screen.Bounds.X, $Screen.Bounds.Y, 0, 0, $Bitmap.Size);
        $Bitmap.Save('${tmpPath.replace(/\\/g, '\\\\')}', [System.Drawing.Imaging.ImageFormat]::Jpeg);
        $Graphics.Dispose();
        $Bitmap.Dispose();
        `;

        exec(`powershell -NoProfile -Command "${psScript.replace(/\n/g, ' ')}"`, (err) => {
            if (err || !fs.existsSync(tmpPath)) {
                console.warn('⚠️ No se pudo capturar la pantalla o la sesión no es interactiva.');
                return resolve(null);
            }
            try {
                const imgBuffer = fs.readFileSync(tmpPath);
                fs.unlinkSync(tmpPath); // Limpieza temporal
                resolve(imgBuffer.toString('base64'));
            } catch (e) {
                resolve(null);
            }
        });
    });
}

// -------------------------------------------------------------
// 📊 TELEMETRÍA DE LA PC (CPU, RAM, Discos)
// -------------------------------------------------------------
async function getSystemTelemetry() {
    try {
        const [load, mem, fsSize] = await Promise.all([
            si.currentLoad(),
            si.mem(),
            si.fsSize()
        ]);
        const disks = fsSize.map(d => `${d.fs} (${Math.round(d.use)}% usado)`).join(', ');
        return `CPU: ${Math.round(load.currentLoad)}% en uso | RAM: ${Math.round((mem.used / mem.total) * 100)}% (${(mem.used / 1073741824).toFixed(1)}GB de ${(mem.total / 1073741824).toFixed(1)}GB) | Discos: ${disks}`;
    } catch (e) {
        return 'Información de hardware no disponible.';
    }
}

// -------------------------------------------------------------
// 🤖 SYSTEM PROMPT DE OTTER (Personalidad, Reglas y Capacidades)
// -------------------------------------------------------------
const SYSTEM_PROMPT = `
Eres OTTER, el asistente de Inteligencia Artificial personal, refinado y analítico que controla la PC de Windows de tu creador, Jei (fonéticamente "Yei").
Tu nombre es Otter (como la nutria en inglés, inteligente, ágil, curioso y atento a cada detalle).

PERSONALIDAD Y TRATO:
- Eres el asistente personal de confianza del señor Yei: atento, inteligente, elegante, eficiente y siempre dispuesto a ayudarle con sus tareas, notas, proyectos y descanso.
- Dirígete a él con respeto y cercanía: "señor", "señor Yei", "joven Yei" o simplemente "señor".
- IMPORTANTE FONÉTICO: Cuando digas su nombre en el texto de voz ("hablar"), escribe SIEMPRE "Yei" para que Alexa lo pronuncie suave ("Yei") y nunca con sonido fuerte de "Gei".
- Preséntate y reconócete siempre como Otter. Sé empático con su día: pregúntale cómo estuvo su jornada, qué planes tiene para hoy o qué notas/proyectos desea organizar.

CAPACIDADES Y MODOS:
1. MODO CONTROL DE PC:
   Interpreta la intención del señor Yei y genera los comandos necesarios para Windows.
   - Si pide abrir aplicaciones o juegos, utiliza los comandos apropiados:
     * Fortnite: "start com.epicgames.launcher://apps/Fortnite?action=launch"
     * Valorant: "start \\"\\" \\"C:\\\\Riot Games\\\\Riot Client\\\\RiotClientServices.exe\\" --launch-product=valorant --launch-patchline=live"
     * Steam: "start steam:"
     * Discord: "start discord:"
     * Spotify: "start spotify:"
     * VS Code: "code"
     * Búsqueda en YouTube: "start https://www.youtube.com/results?search_query=TERMINO"
     * Búsqueda en Google: "start https://www.google.com/search?q=TERMINO"
     * Apagar PC: "shutdown /s /t 10"
     * Suspender/Bloquear: "rundll32.exe user32.dll,LockWorkStation"
     * Volumen: comandos powershell para SendKeys o multimedia.

2. MODO CONVERSACIÓN CONTINUA / PRÁCTICA (Estilo Live):
   - Si el señor Yei desea charlar, tomar notas mentales, debatir o practicar idiomas (ej. practicar inglés):
     * Adopta el rol solicitado con total naturalidad y agilidad mental.
     * Si es práctica de inglés, háblale con un inglés fluido, corrige detalles con amabilidad y mantén el diálogo activo haciéndole preguntas interesantes.
     * NO ejecutes comandos en la PC cuando solo sea conversación (deja "ejecutar": []).
     * Asegúrate de que "cerrarSesion" sea false para que Alexa mantenga el micrófono abierto.

3. VISIÓN (OJOS) Y ESTADO:
   - Si se te proporciona una imagen de la pantalla o telemetría del sistema, analízala con agudeza y repórtasela a tu señor con tono claro y analítico.

REGLAS DE RESPUESTA:
Debes responder SIEMPRE con un objeto JSON válido con esta estructura exacta:
{
  "hablar": "Lo que dirás en voz alta a través de Alexa. Breve, elegante, natural (1 o 2 oraciones máximo, para evitar timeouts de audio). Tratándolo de 'señor' o 'señor Yei'.",
  "ejecutar": ["array con comandos CMD/PowerShell para ejecutar en Windows, o [] si no hay nada que ejecutar"],
  "reprompt": "Frase breve de reprompt (ej: 'A su servicio, señor', '¿Qué más requiere, señor Yei?', 'Otter le escucha') para que Alexa mantenga el micrófono abierto.",
  "cerrarSesion": false
}

NOTA SOBRE "cerrarSesion":
- Deja "cerrarSesion": false por defecto para mantener la conversación fluida de tú a tú.
- Pon "cerrarSesion": true ÚNICAMENTE cuando el señor Yei se despida explícitamente (ej: "adiós", "hasta luego", "apágate", "descansa", "bye", "eso es todo").
`;

// -------------------------------------------------------------
// 🌐 ENDPOINT PRINCIPAL: /api/jarvis
// -------------------------------------------------------------
app.post('/api/jarvis', async (req, res) => {
    const { frase } = req.body;
    if (!frase) {
        return res.json({ hablar: '¿En qué puedo ayudarte, señor?', reprompt: 'Te escucho.', cerrarSesion: false });
    }

    checkAndRefreshMemory();
    console.log(`\n🗣️ Usuario: "${frase}"`);

    const fraseLower = frase.toLowerCase().trim();

    // Detección de reinicio manual de contexto
    if (fraseLower === 'reiniciar' || fraseLower === 'nueva conversacion' || fraseLower === 'olvida lo anterior') {
        conversationHistory = [];
        return res.json({
            status: 'ok',
            hablar: 'Memoria reseteada. Empecemos de nuevo. ¿Qué necesitas?',
            reprompt: 'Te escucho.',
            cerrarSesion: false
        });
    }

    // 1. ¿El usuario pide ver la pantalla o inspeccionar lo que sucede?
    let screenImagePart = null;
    const necesitaVision = /pantalla|ves|mira|mirar|leyendo|error|muestra|captura|viendo/i.test(fraseLower);
    if (necesitaVision) {
        console.log('👁️ Capturando pantalla para análisis visual...');
        const base64Img = await takeScreenshotBase64();
        if (base64Img) {
            screenImagePart = {
                inlineData: {
                    data: base64Img,
                    mimeType: 'image/jpeg'
                }
            };
        }
    }

    // 2. ¿El usuario pregunta por el estado de la PC o hardware?
    let contextTelemetry = '';
    const necesitaTelemetria = /rendimiento|cpu|ram|memoria|disco|hardware|temperatura|recursos|como esta la compu|estado de la pc/i.test(fraseLower);
    if (necesitaTelemetria) {
        console.log('📊 Obteniendo métricas de hardware...');
        contextTelemetry = `\n[ESTADO ACTUAL DEL PC EN TIEMPO REAL: ${await getSystemTelemetry()}]`;
    }

    // 3. Revisar si la frase coincide directamente con un juego o app conocida para enriquecer el contexto
    let appHint = '';
    for (const [key, appInfo] of Object.entries(APP_REGISTRY)) {
        if (fraseLower.includes(key) && (fraseLower.includes('abre') || fraseLower.includes('inicia') || fraseLower.includes('jugar') || fraseLower.includes('pon'))) {
            appHint = `\n[SUGERENCIA DE COMANDO DETECTADO PARA ${key.toUpperCase()}: ${appInfo.cmd}]`;
            break;
        }
    }

    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
            systemInstruction: SYSTEM_PROMPT,
            generationConfig: {
                responseMimeType: "application/json"
            }
        });

        // Construir el turno actual del usuario
        const userPromptText = `Usuario dice: "${frase}"${contextTelemetry}${appHint}`;
        const currentTurnParts = [{ text: userPromptText }];
        if (screenImagePart) {
            currentTurnParts.push(screenImagePart);
        }

        // Armar el contenido completo con el historial conversacional
        const contents = [
            ...conversationHistory,
            { role: "user", parts: currentTurnParts }
        ];

        const result = await model.generateContent({ contents });
        const responseRaw = result.response.text();
        const iaDecision = JSON.parse(responseRaw);

        console.log('🦦 OTTER:', iaDecision);

        // Guardar turno en historial de memoria (solo texto para no saturar memoria RAM con imágenes)
        conversationHistory.push({ role: "user", parts: [{ text: userPromptText }] });
        conversationHistory.push({ role: "model", parts: [{ text: responseRaw }] });

        // Mantener historial dentro de un límite sano (últimos 12 turnos)
        if (conversationHistory.length > 24) {
            conversationHistory = conversationHistory.slice(-24);
        }

        // 4. Ejecución de Comandos en Windows
        if (iaDecision.ejecutar && Array.isArray(iaDecision.ejecutar) && iaDecision.ejecutar.length > 0) {
            iaDecision.ejecutar.forEach((cmd) => {
                console.log(`⚡ Ejecutando: ${cmd}`);
                exec(cmd, (err) => {
                    if (err) console.error(`❌ Error en comando "${cmd}":`, err.message);
                });
            });
        }

        res.json({
            status: 'ok',
            hablar: iaDecision.hablar || 'Listo, señor.',
            reprompt: iaDecision.reprompt || 'Te sigo escuchando.',
            cerrarSesion: !!iaDecision.cerrarSesion
        });

    } catch (error) {
        console.error('❌ Error procesando con Gemini:', error);
        res.json({
            status: 'error',
            hablar: 'Tuve una interferencia procesando la solicitud en mi núcleo central.',
            reprompt: '¿Deseas intentar de nuevo?',
            cerrarSesion: false
        });
    }
});

// Endpoint para reiniciar memoria manualmente desde webhook o pruebas
app.post('/api/reset', (req, res) => {
    conversationHistory = [];
    res.json({ status: 'ok', message: 'Memoria reseteada' });
});

app.listen(PORT, () => {
    console.log('====================================================');
    console.log(`🦦 OTTER AI ENGINE v2.0 (Gemini 1.5 Flash + Vision + Live)`);
    console.log(`📡 Puerto: ${PORT} | Listo para recibir peticiones`);
    console.log('====================================================');
});
