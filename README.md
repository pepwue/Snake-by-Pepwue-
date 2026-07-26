# Snake-by-Pepwue-
# Minijuego Snake - Documentación Técnica y Manual del Sistema

## 1. Resumen Ejecutivo

El presente repositorio contiene la implementación completa del minijuego **Snake**, desarrollado mediante estándares web modernos (**HTML5**, **CSS3** y **JavaScript Vanilla ES6+**). La aplicación combina las mecánicas arcade tradicionales del videojuego de la serpiente con un motor modular optimizado, un sistema progresivo de experiencia y niveles (XP), efectos de síntesis de audio en tiempo real mediante la **Web Audio API**, y una suite integrada de herramientas para desarrollador y pruebas (*Dev Tool & Cheats Panel*).

El proyecto fue diseñado sin dependencias de bibliotecas o marcos de trabajo externos, garantizando una ejecución ligera, de alto rendimiento y totalmente adaptable a cualquier entorno de navegación moderno.

---

## 2. Arquitectura del Sistema y Pila Tecnológica

La arquitectura del proyecto está estructurada bajo el principio de separación de responsabilidades (*Separation of Concerns*), distribuida en tres capas fundamentales:

### 2.1. Estructura de Dominio e Interfaz (HTML5 Semántico)
- **`index.html`**: Define la estructura DOM de la aplicación. Contiene el encabezado de marcadores, el contenedor del lienzo (`<canvas id="snakeCanvas">`), las superposiciones modales de interfaz (*Start Screen*, *Level Summary*, *Dev Password Modal*, *Dev Test & Cheats Overlay*) y el pie de página promocional/instruccional.

### 2.2. Capa de Estilo y Sistema de Diseño (Vanilla CSS3)
- **`style.css`**: Define el sistema de diseño visual basado en una estética oscura *arcade neón* (*Dark Neon Glassmorphism*).
- **Flexbox y CSS Grid Layout**: Empleados para la distribución equilibrada del marcador, el menú de selección de dificultad y el panel estructurado de desarrollador.
- **Micro-Animaciones e Indicadores de Estado**: Implementa transiciones CSS avanzadas, transformaciones de escala, efectos de resplandor (*box-shadow / text-shadow*), animaciones keyframe (`@keyframes lockShake`, `@keyframes levelUpPulse`) e insignias dinámicas para elementos bloqueados.

### 2.3. Motor Lógico y Renderizado en Tiempo Real (JavaScript ES6+)
- **`script.js`**: Implementa el bucle principal de juego mediante `requestAnimationFrame`, la lógica de movimiento discreto por intervalos de tiempo (*Step-based Movement*), la gestión de colisiones, el motor de partículas de confeti, la pila de síntesis de audio y el sistema de almacenamiento persistente (`localStorage`).

---

## 3. Lógica del Motor de Juego (Game Engine)

### 3.1. Control del Tiempo y Bucle Principal
El motor opera utilizando un bucle continuo de renderizado (`gameLoop`), desacoplado de la tasa de refresco del monitor mediante la verificación del tiempo transcurrido desde el último ciclo lógico (`timestamp - lastStepTime >= STEP_INTERVAL`).

```javascript
function gameLoop(timestamp) {
  if (currentState === STATE.PLAYING && timestamp - lastStepTime >= STEP_INTERVAL) {
    step();
    lastStepTime = timestamp;
  }
  render();
  requestAnimationFrame(gameLoop);
}
```

### 3.2. Representación del Tablero y Sistema de Coordenadas
El tablero de juego es una cuadrícula bidimensional discreta de tamaño $N \times N$ (`GRID_SIZE`), renderizada dentro de un lienzo de $500 \times 500$ píxeles (`CANVAS_SIZE`). Las dimensiones de cada celda (`CELL_SIZE`) se calculan dinámicamente:

$$\text{CELL\_SIZE} = \frac{\text{CANVAS\_SIZE}}{\text{GRID\_SIZE}}$$

### 3.3. Detección de Celdas Libres y Spawning
Para garantizar la colocación segura de manzanas y obstáculos sin superposición sobre la serpiente u otros elementos activos, el motor ejecuta un algoritmo de recopilación de celdas desocupadas (`getFreeCells`):

$$\text{FreeCells} = \{ (x, y) \mid 0 \le x, y < N \land (x, y) \notin (\text{Snake} \cup \text{Apples} \cup \text{Obstacles}) \}$$

Cuando la manzana es consumida o se requiere un nuevo obstáculo, se selecciona un índice pseudoaleatorio de la lista de celdas libres.

### 3.4. Detección de Colisiones y Mecánica de Crecimiento
En cada paso de la serpiente, se calcula la posición proyectada de la cabeza (`newHead`). En condiciones normales:
1. **Colisión con Límites del Tablero**: Se activa si $x < 0 \lor x \ge N \lor y < 0 \lor y \ge N$.
2. **Colisión con Obstáculos**: Se activa si la posición de la cabeza coincide con algún punto del arreglo `obstacles`.
3. **Colisión con Autoconsumo**: Se activa si la cabeza colisiona con cualquier segmento del cuerpo de la serpiente.
4. **Crecimiento Diferido**: Al consumir una manzana, se incrementa la puntuación y se añade una pila de crecimiento diferido (`pendingGrowthSegments++`). Durante los siguientes pasos, la cola de la serpiente no se elimina hasta agotar el contador de crecimiento.

---

## 4. Sistema de Niveles, Experiencia (XP) y Desbloqueos

El juego incorpora un sistema de progreso acumulativo persistente a través del almacenamiento local del navegador (`localStorage.getItem('snake_total_xp')`).

### 4.1. Ecuación de Cálculo de Nivel y Experiencia
El nivel del jugador ($L$) y el progreso de experiencia dentro del nivel actual ($XP_{\text{local}}$) se determinan mediante las siguientes expresiones matemáticas:

$$L = \left\lfloor \frac{\text{totalXP}}{1000} \right\rfloor$$

$$XP_{\text{local}} = \text{totalXP} \pmod{1000}$$

$$\text{Porcentaje de Progreso} = \left( \frac{XP_{\text{local}}}{1000} \right) \times 100$$

### 4.2. Matriz de Requisitos y Desbloqueo de Dificultades
Las dificultades disponibles están sujetas a umbrales mínimos de nivel. Los botones correspondientes a modalidades bloqueadas exhiben un estado visual atenuado (*grayscale*), deshabilitan su selección y muestran el título dinámico `🔒 Niv. X`:

| Dificultad | Dimensión Tablero | Velocidad (Paso) | Requisito de Nivel | Estado Inicial |
| :--- | :---: | :---: | :---: | :---: |
| **Fácil** | $20 \times 20$ | $110\text{ ms}$ | **Nivel 0** | Desbloqueado |
| **Intermedio** | $15 \times 15$ | $110\text{ ms}$ | **Nivel 20** ($20.000\text{ XP}$) | Bloqueado (`🔒 Niv. 20`) |
| **Difícil** | $10 \times 10$ | $110\text{ ms}$ | **Nivel 30** ($30.000\text{ XP}$) | Bloqueado (`🔒 Niv. 30`) |
| **Custom** | Ajustable ($5-50$) | Ajustable ($40-300\text{ ms}$) | **Nivel 100** ($100.000\text{ XP}$) | Bloqueado (`🔒 Niv. 100`) |

### 4.3. Pantalla de Resumen Animado Pospartida
Al concluir una partida (*Game Over* o *Victoria*), el sistema transiciona a la interfaz superpuesta `#level-summary-overlay`. Durante esta fase:
- Se muestra el marcador dinámico de **PUNTOS CONSEGUIDOS** (ej. `+450`).
- Un temporizador iterativo descarga los puntos obtenidos hacia el contador global de experiencia (`totalXP`).
- La barra de progreso de nivel en pantalla se llena en tiempo real.
- Si el acumulado supera un múltiplo de $1000\text{ XP}$, el nivel se incrementa instantáneamente, activando una animación de destello en la estrella del banner (`@keyframes levelUpPulse`) y un tono de felicitación de alta frecuencia (*Level Up Chime*).

---

## 5. Motor de Síntesis de Audio (Web Audio API)

Para evitar la carga de archivos multimedia externos y garantizar tiempos de respuesta inmediatos sin latencia, el juego sintetiza sus efectos de sonido en tiempo real utilizando la **Web Audio API** mediante osciladores y filtros en cadena (*Signal Graph Chain*):

$$\text{OscillatorNode} \longrightarrow \text{BiquadFilterNode} \longrightarrow \text{GainNode} \longrightarrow \text{AudioDestination}$$

### 5.1. Efectos Sintetizados
1. **Fanfarria de Victoria (`playTrumpetFanfare`)**: Secuencia triádica ascendente en onda diente de sierra (*sawtooth*) con filtro pasobajo en $1400\text{ Hz}$ y envolvente de ganancia rápida.
2. **Derrota / Game Over (`playSadTrombone`)**: Sintetiza el clásico *trombón triste* de 4 notas en frecuencia descendente ($E\flat_4 \to D_4 \to D\flat_4 \to C_4 \to F_3$) con modulación wah-wah pasobajo descendente ($1400\text{ Hz} \to 350\text{ Hz}$) y factor de resonancia $Q=3$.
3. **Beeps de Cuenta Regresiva y Advertencia (`playBeep`)**: Ondas senoidales/diente de sierra puras de corta duración para retroalimentación táctil y cuenta regresiva.

---

## 6. Panel de Desarrollador y Suite de Cheats (Dev Tool)

El juego integra un entorno completo de pruebas y manipulación en caliente, accesible mediante la tecla <kbd>ALT</kbd>.

### 6.1. Protocolo de Pausa Automática y Reanudación con Reacción
Al abrir el panel de desarrollador durante una partida en curso:
- El juego detiene inmediatamente el bucle lógico (`currentState = STATE.PAUSED`).
- Al cerrar el panel, el sistema verifica si la partida estaba activa previamente (`previousStateBeforeDev === STATE.PLAYING`). De ser así, se ejecuta automáticamente un conteo regresivo de 3 segundos (`3, 2, 1, ¡YA!`) para brindar un margen de reacción al jugador antes de restaurar el movimiento.

### 6.2. Módulo de Cheats y Modificadores de Juego
- **God Mode (Modo Dios / Invencibilidad)**: Desactiva las comprobaciones de colisión contra obstáculos y contra el cuerpo de la serpiente. Asimismo, habilita el teletransporte envolvente (*Screen Wrap*) a través de los cuatro bordes del tablero.
- **Generador de Obstáculos en Tiempo Real**: Permite inyectar obstáculos individuales sobre celdas vacías (`+1 Obstáculo`) o vaciar el mapa por completo (`Limpiar Mapa`).
- **Personalización de Aspecto (Skins de Serpiente)**: Cambiador dinámico de paleta cromática con soporte para los estilos: *Verde Neón* (Predeterminado), *Cian*, *Rosa Neón*, *Fuego Dorado* y *Rainbow / Arcoíris animado* (con ciclo de tono armónico $\text{HSL}$ en función del tiempo).
- **Modificación de Velocidad y Mapa en Caliente**: Presets para alternar la velocidad del motor ($160\text{ ms}$, $110\text{ ms}$, $70\text{ ms}$, $40\text{ ms}$) y la dimensión del mapa ($10\times10$, $15\times15$, $20\times20$, $30\times30$, $50\times50$) en tiempo real.

### 6.3. Aislamiento de Entorno de Pruebas
Las pruebas ejecutadas desde la suite de desarrollador (como `Probar Victoria` o `Probar Game Over`) operan bajo un indicador de prueba (`isDevTesting = true`). Esto permite previsualizar las pantallas, animaciones y efectos de sonido en pantalla sin alterar, sumar ni corruptos los datos reales de puntuación o experiencia guardados en la cuenta del usuario.

---

## 7. Estructura de Archivos del Repositorio

```text
c:/AG PJ/1/
├── index.html              # Estructura HTML5 semántica y modales de interfaz
├── style.css               # Hoja de estilos CSS3, variables y animaciones
├── script.js               # Motor de juego, Web Audio API y lógica de desarrollo
├── README.md               # Documentación técnica completa del proyecto
└── Docs/
    └── snake_plan.md       # Plan arquitectónico inicial y especificaciones
```

---

## 8. Guía de Instalación, Ejecución y Despliegue

### 8.1. Ejecución Local
No se requiere compilación ni instalación de paquetes mediante Node.js o gestores de dependencias. Para ejecutar el proyecto en local:
1. Clone o descargue el repositorio en su equipo.
2. Abra el archivo `index.html` directamente en cualquier navegador web moderno (Google Chrome, Mozilla Firefox, Microsoft Edge, Safari).

### 8.2. Comandos para Publicación en GitHub
Para inicializar y subir el proyecto a un repositorio de GitHub desde la terminal:

```bash
git init
git add .
git commit -m "Initial commit: Proyecto Snake Game completo con sistema de niveles y Dev Tools"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/snake-game-custom.git
git push -u origin main
```

### 8.3. Habilitación de GitHub Pages
Para alojar el videojuego en vivo en la Web de forma gratuita:
1. Diríjase a su repositorio en GitHub.
2. Navegue a **Settings** $\to$ **Pages**.
3. En la sección **Build and deployment** $\to$ **Branch**, seleccione `main` y guarde los cambios (**Save**).
4. El juego estará disponible en pocos segundos a través de la URL: `https://TU_USUARIO.github.io/snake-game-custom/`.

---

## 9. Controles del Juego

- **Movimiento de la Serpiente**: Flecha Arriba <kbd>↑</kbd>, Flecha Abajo <kbd>↓</kbd>, Flecha Izquierda <kbd>←</kbd>, Flecha Derecha <kbd>→</kbd> o teclas <kbd>W</kbd>, <kbd>S</kbd>, <kbd>A</kbd>, <kbd>D</kbd>.
- **Panel de Desarrollador / Cheats**: Tecla <kbd>ALT</kbd> (Abre/Cierra el panel con pausa automática y reanudación guiada).
- **Interacción con Interfaz**: Clic Izquierdo del ratón sobre los botones y superposiciones.

---

## 10. Licencia

Este proyecto se distribuye bajo la Licencia **MIT**. Es de código abierto y libre para su modificación, estudio y redistribución.
