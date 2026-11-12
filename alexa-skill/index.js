const Alexa = require('ask-sdk-core');
const https = require('https');

// Enlace de ngrok estático permanente
const PC_BASE_URL = 'https://uranological-handloomed-christi.ngrok-free.dev';

function sendJarvisRequest(frase) {
    return new Promise((resolve) => {
        const data = JSON.stringify({ frase });
        const urlParts = new URL(PC_BASE_URL + '/api/jarvis');

        const options = {
            hostname: urlParts.hostname,
            port: 443,
            path: urlParts.pathname,
            method: 'POST',
            timeout: 7000, // Timeout antes de que expire la lambda de Alexa
            headers: {
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true',
                'Content-Length': Buffer.byteLength(data)
            }
        };

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', d => body += d);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    resolve({ hablar: 'Respuesta ilegible de la PC.', cerrarSesion: false, reprompt: '¿Qué deseas hacer?' });
                }
            });
        });

        req.on('timeout', () => {
            req.destroy();
            resolve({ hablar: 'La computadora tardó en responder.', cerrarSesion: false, reprompt: '¿Seguimos?' });
        });

        req.on('error', () => {
            resolve({ hablar: 'El servidor local en tu PC está desconectado.', cerrarSesion: true });
        });

        req.write(data);
        req.end();
    });
}

const ComandoLibreIntentHandler = {
    canHandle(h) {
        return Alexa.getRequestType(h.requestEnvelope) === 'IntentRequest'
            && Alexa.getIntentName(h.requestEnvelope) === 'ComandoLibreIntent';
    },
    async handle(h) {
        const frase = Alexa.getSlotValue(h.requestEnvelope, 'frase');
        if (!frase) {
            return h.responseBuilder
                .speak('¿Qué necesitas, señor?')
                .reprompt('Te escucho.')
                .getResponse();
        }

        const respuestaIA = await sendJarvisRequest(frase);
        const respuestaVoz = respuestaIA.hablar || 'Comando procesado.';
        const repromptVoz = respuestaIA.reprompt || 'Te sigo escuchando.';

        // Modo conversación continuo / Cierre dinámico
        if (respuestaIA.cerrarSesion) {
            return h.responseBuilder
                .speak(respuestaVoz)
                .withShouldEndSession(true)
                .getResponse();
        } else {
            return h.responseBuilder
                .speak(respuestaVoz)
                .reprompt(repromptVoz) // Mantiene el micrófono y el aro azul de Alexa encendido para hablar de tú a tú
                .getResponse();
        }
    }
};

const GREETINGS = [
    'Sistemas Otter en línea. ¿En qué vamos a trabajar el día de hoy, señor Yei?',
    'Otter a su servicio, señor. ¿Cómo estuvo su jornada el día de hoy?',
    'Bienvenido de vuelta, señor Yei. Otter reportándose. ¿Qué planes tenemos para hoy?',
    'A sus órdenes, señor. ¿Cómo le fue hoy y qué notas o proyectos revisamos?'
];

const LaunchRequestHandler = {
    canHandle(h) {
        return Alexa.getRequestType(h.requestEnvelope) === 'LaunchRequest';
    },
    async handle(h) {
        // Saludo dinámico y elegante al puro estilo JARVIS de Tony Stark
        const saludo = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];

        return h.responseBuilder
            .speak(saludo)
            .reprompt('¿Qué órdenes tiene para hoy, señor?')
            .getResponse();
    }
};

const CancelAndStopIntentHandler = {
    canHandle(h) {
        return Alexa.getRequestType(h.requestEnvelope) === 'IntentRequest'
            && (Alexa.getIntentName(h.requestEnvelope) === 'AMAZON.CancelIntent' || Alexa.getIntentName(h.requestEnvelope) === 'AMAZON.StopIntent');
    },
    handle(h) {
        return h.responseBuilder
            .speak('Desconectando sistemas. Hasta luego.')
            .withShouldEndSession(true)
            .getResponse();
    }
};

const SessionEndedRequestHandler = {
    canHandle(h) {
        return Alexa.getRequestType(h.requestEnvelope) === 'SessionEndedRequest';
    },
    handle(h) {
        return h.responseBuilder.getResponse();
    }
};

exports.handler = Alexa.SkillBuilders.custom()
    .addRequestHandlers(
        LaunchRequestHandler,
        ComandoLibreIntentHandler,
        CancelAndStopIntentHandler,
        SessionEndedRequestHandler
    )
    .lambda();
