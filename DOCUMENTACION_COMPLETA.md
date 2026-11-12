# 🦦 Manual Maestro de Instalación, Configuración y Arquitectura: OTTER v2.0
> **Control Total de PC mediante IA con Alexa + Google Gemini 1.5 Flash + Visión + Modo Live + ngrok**

Este documento contiene la **guía paso a paso desde cero** para instalar, configurar y poner en marcha todo el sistema de tu asistente personal **Otter**.

---

## 📑 Tabla de Contenidos
1. [Requisitos Previos](#1-requisitos-previos)
2. [Instalación y Configuración en la PC (Paso a Paso)](#2-instalación-y-configuración-en-la-pc-paso-a-paso)
   - [Paso 2.1: Dependencias del proyecto](#paso-21-dependencias-del-proyecto)
   - [Paso 2.2: Configuración de la API Key de Google Gemini](#paso-22-configuración-de-la-api-key-de-google-gemini)
   - [Paso 2.3: Configuración del Túnel Permanente de ngrok](#paso-23-configuración-del-túnel-permanente-de-ngrok)
3. [Configuración de la Alexa Custom Skill (En la Nube)](#3-configuración-de-la-alexa-custom-skill-en-la-nube)
   - [Paso 3.1: Crear la Skill en Amazon Developer](#paso-31-crear-la-skill-en-amazon-developer)
   - [Paso 3.2: Configurar el Interaction Model (JSON Editor)](#paso-32-configurar-el-interaction-model-json-editor)
   - [Paso 3.3: Configurar el Código Lambda (Pestaña Code)](#paso-33-configurar-el-código-lambda-pestaña-code)
4. [Cómo Iniciar el Asistente en el Día a Día](#4-cómo-iniciar-el-asistente-en-el-día-a-día)
   - [Opción A: Inicio con 1 Clic (start_jarvis.bat)](#opción-a-inicio-con-1-clic-start_jarvisbat)
   - [Opción B: Inicio Manual desde Terminal](#opción-b-inicio-manual-desde-terminal)
   - [Opción C: Inicio Automático al Encender la PC (Windows Startup)](#opción-c-inicio-automático-al-encender-la-pc-windows-startup)
5. [Guía de Uso y Comandos Reales de Voz](#5-guía-de-uso-y-comandos-reales-de-voz)
6. [Estructura y Explicación Técnica de Archivos](#6-estructura-y-explicación-técnica-de-archivos)
7. [Resolución de Problemas Frecuentes (Troubleshooting)](#7-resolución-de-problemas-frecuentes-troubleshooting)

---

## 1. Requisitos Previos

Para que todo funcione necesitas:
* **Hardware:**
  * PC con Windows 10 u 11.
  * Dispositivo con Alexa (Echo Dot, Echo Spot, Echo Show o la app de Alexa en tu teléfono).
* **Software instalado en Windows:**
  * **Node.js** (versión 18 o superior). Puedes verificarlo abriendo una terminal y escribiendo `node -v`.
* **Cuentas gratuitas requeridas:**
  1. Cuenta en [Google AI Studio](https://aistudio.google.com/) (para obtener tu API Key gratuita de Gemini).
  2. Cuenta en [ngrok](https://ngrok.com/) (para obtener tu dominio estático gratuito y authtoken).
  3. Cuenta en [Amazon Developer Console](https://developer.amazon.com/alexa/console/ask) (para crear la Alexa Skill).

---

## 2. Instalación y Configuración en la PC (Paso a Paso)

### Paso 2.1: Dependencias del proyecto
Abre una terminal en la carpeta del proyecto (`C:\Users\Administrado\Desktop\ALEXA`) y ejecuta:
```powershell
npm install
```
Esto instalará las librerías necesarias:
* `express`: Servidor HTTP local en el puerto 3000.
* `@google/generative-ai`: SDK oficial de Google para Gemini 1.5 Flash.
* `systeminformation`: Telemetría en tiempo real (CPU, RAM, discos).
* `dotenv`: Carga segura de variables de entorno desde el archivo `.env`.

---

### Paso 2.2: Configuración de la API Key de Google Gemini
1. Entra a [https://aistudio.google.com/](https://aistudio.google.com/).
2. Inicia sesión con tu cuenta de Google y haz clic en el botón azul **Get API key**.
3. Haz clic en **Create API key** y copia la clave generada (empieza por `AIzaSy...`).
4. Abre el archivo **`.env`** que está en esta carpeta y pega tu clave reemplazando el texto:
   ```env
   PORT=3000
   GEMINI_API_KEY=AIzaSyTuClaveRealDeGeminiAqui
   ```
5. Guarda el archivo `.env`.

---

### Paso 2.3: Configuración del Túnel Permanente de ngrok
Para que el enlace no cambie nunca, ngrok te proporciona 1 dominio fijo gratuito:

1. **Tu dominio estático registrado es:**
   ```text
   uranological-handloomed-christi.ngrok-free.dev
   ```
2. **El ejecutable `ngrok.exe` ya se encuentra en esta carpeta.**
3. **El token de autenticación ya quedó configurado** con tu cuenta mediante el comando:
   ```powershell
   .\ngrok.exe config add-authtoken 30NeYAasw1Nd4qTwjrYRrhqJikv_JCrh81AmPbQUPo4uYBi9
   ```
   *(El archivo de configuración de ngrok quedó guardado en tu PC en `C:\Users\Administrado\AppData\Local\ngrok\ngrok.yml`)*.

---

## 3. Configuración de la Alexa Custom Skill (En la Nube)

### Paso 3.1: Crear la Skill en Amazon Developer
1. Entra a [Alexa Developer Console](https://developer.amazon.com/alexa/console/ask).
2. Haz clic en **Create Skill**.
3. Configuración inicial:
   * **Skill name:** `Mi Compu` (o el nombre que prefieras).
   * **Primary locale:** `Spanish (US)` o `Spanish (Spain)` (el idioma configurado en tu Echo).
   * **Model:** Selecciona **Other** $\rightarrow$ **Custom**.
   * **Hosting:** Selecciona **Alexa-hosted (Node.js)**.
4. Haz clic en **Next** y luego en **Create Skill**. Espera un minuto a que Amazon inicialice el entorno.

---

### Paso 3.2: Configurar el Interaction Model (JSON Editor)
1. En el menú superior de la consola de Alexa, ve a la pestaña **Build**.
2. En la barra lateral izquierda, busca **Interaction Model** $\rightarrow$ haz clic en **JSON Editor**.
3. Borra todo lo que haya en la caja de texto.
4. Abre el archivo de tu proyecto **`alexa-skill/interactionModel.json`**, copia todo su contenido y pégalo en el editor de la consola de Alexa.
5. Haz clic en el botón superior **Save Model**.
6. Luego haz clic en el botón **Build Model** (espera unos segundos hasta que diga *Full Build Successful*).

---

### Paso 3.3: Configurar el Código Lambda (Pestaña Code)
1. En el menú superior de la consola de Alexa, haz clic en la pestaña **Code**.
2. En la lista de archivos de la izquierda, selecciona **`index.js`**.
3. Borra todo el código que viene por defecto.
4. Abre el archivo de tu proyecto **`alexa-skill/index.js`**, copia todo su contenido y pégalo.
5. Verifica que en la línea 5 aparezca tu dominio de ngrok:
   ```javascript
   const PC_BASE_URL = 'https://uranological-handloomed-christi.ngrok-free.dev';
   ```
6. Haz clic en el botón **Save** y luego en el botón **Deploy** (espera a que el despliegue finalice con éxito).

---

## 4. Cómo Iniciar el Asistente en el Día a Día

Para que JARVIS reciba las órdenes de Alexa, deben estar corriendo el túnel y el servidor local en tu PC:

### Opción A: Inicio con 1 Clic (start_jarvis.bat)
En el Explorador de Archivos, ve a `C:\Users\Administrado\Desktop\ALEXA` y haz **doble clic en `start_jarvis.bat`**.
* Se abrirá automáticamente la ventana de ngrok conectada a tu dominio estático.
* Se abrirá automáticamente la ventana del servidor Node.js en el puerto 3000.
* ¡Listo! El sistema ya está escuchando a Alexa.

---

### Opción B: Inicio Manual desde Terminal
Si prefieres tener el control en la terminal de Antigravity:

* **Terminal 1 (Túnel ngrok):**
  ```powershell
  .\ngrok.exe http --url=uranological-handloomed-christi.ngrok-free.dev 3000
  ```
* **Terminal 2 (Servidor Node.js):**
  ```powershell
  node server.js
  ```

---

### Opción C: Inicio Automático al Encender la PC (Windows Startup)
Para que no tengas que abrir nada manualmente cada vez que enciendas tu computadora:
1. Presiona en tu teclado las teclas `Windows + R`.
2. Escribe `shell:startup` y presiona **Enter**. Se abrirá la carpeta de inicio de Windows.
3. Haz clic derecho sobre el archivo `start_jarvis.bat` de tu carpeta `ALEXA` y selecciona **Crear acceso directo**.
4. Pega ese acceso directo dentro de la carpeta `shell:startup`.
5. A partir de ahora, cada vez que enciendas la PC (o la prendas remotamente con una tarjeta PCIe o Wake-on-LAN), JARVIS se levantará solo en segundo plano.

---

## 5. Guía de Uso y Comandos Reales de Voz

### Control de Programas, Videojuegos y Cierre de Ventanas
* *"Otter, dile a mi compu que abra Valorant"* $\rightarrow$ Ejecuta el Riot Client con los parámetros de lanzamiento de Valorant.
* *"Otter, cierra Spotify"* $\rightarrow$ Mata el proceso `Spotify.exe` en segundo plano.
* *"Otter, cierra esta ventana"* o *"Cierra esto"* $\rightarrow$ Envía `Alt + F4` a la ventana activa.
* *"Otter, minimiza todo"* $\rightarrow$ Muestra el escritorio limpio.
* *"Otter, dile a mi compu que abra Fortnite"* $\rightarrow$ Lanza el protocolo directo de Epic Games Launcher para Fortnite.
* *"Otter, abre Spotify y pon música para programar"*.
* *"Otter, abre VS Code"* y luego *"Otter, cierra VS Code"*.

### Visión en Tiempo Real (Ojos) y Telemetría
* *"Alexa, dile a mi compu: ¿cómo está el rendimiento del equipo?"* $\rightarrow$ Consulta el uso de CPU, RAM ocupada y discos libres.
* *"Alexa, dile a mi compu que mire la pantalla y me diga qué error sale"* $\rightarrow$ Captura el monitor y analiza la imagen con Gemini.

### Modo Conversación Continua / Práctica (Estilo Gemini Live)
1. Dices: *"Alexa, abre mi compu"* $\rightarrow$ Alexa responde: *"Sistemas JARVIS en línea. Adelante"* (y el aro azul se queda encendido).
2. Dices: *"Quiero practicar inglés"* $\rightarrow$ JARVIS cambia al rol de profesor en inglés y te hace una pregunta.
3. Tú respondes en inglés $\rightarrow$ JARVIS te contesta de inmediato sin que tengas que volver a decir la palabra "Alexa".
4. Cuando termines, solo dices: *"Eso es todo, adiós"* $\rightarrow$ JARVIS responde: *"Desconectando sistemas. Hasta luego"* y apaga el micrófono.

---

## 6. Estructura y Explicación Técnica de Archivos

```
C:\Users\Administrado\Desktop\ALEXA\
├── .env                              <-- Tu API Key de Gemini y puerto
├── .env.example                      <-- Plantilla de configuración
├── server.js                         <-- Motor en Node.js (Gemini, Visión, Telemetría, Memoria)
├── start_jarvis.bat                  <-- Script de inicio en 1 clic
├── ngrok.exe                         <-- Túnel seguro con dominio fijo
├── package.json                      <-- Dependencias de Node.js instaladas
├── README.md                         <-- Resumen del proyecto
├── DOCUMENTACION_COMPLETA.md         <-- Este manual completo
└── alexa-skill/
    ├── index.js                      <-- Código AWS Lambda para la consola de Alexa
    └── interactionModel.json         <-- Vocabulario e intents para la consola de Alexa
```

---

## 7. Resolución de Problemas Frecuentes (Troubleshooting)

### 1. Alexa responde: *"El servidor local en tu PC está desconectado"*
* **Causa:** El servidor `node server.js` o el túnel de `ngrok` no están corriendo en tu PC.
* **Solución:** Ejecuta `start_jarvis.bat` en tu PC y verifica que ambas ventanas permanezcan abiertas.

### 2. El servidor muestra: *"Tuve una interferencia procesando la solicitud..."*
* **Causa:** La API Key de Gemini no está configurada o es inválida.
* **Solución:** Revisa el archivo `.env` y asegúrate de haber pegado tu clave de [Google AI Studio](https://aistudio.google.com/).

### 3. Error: *"Session timeout"* en Alexa (tarda más de 8 segundos)
* **Causa:** Una petición muy pesada o lentitud en la red.
* **Solución:** El sistema ya utiliza **Gemini 1.5 Flash** optimizado para responder en menos de 1 segundo. Si ocurre, prueba diciendo frases más directas.

### 4. La memoria conversacional no recuerda lo que dije antes
* **Causa:** Pasaron más de 10 minutos desde tu última orden, por lo que el contexto se reinició por seguridad de memoria RAM.
* **Solución:** Habla de forma continua o vuelve a indicar el contexto (ej. *"Sobre el video de YouTube que abrimos..."*).
