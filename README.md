# GunBound WC · Calculadora balística

Aplicación web local desarrollada con React, TypeScript y Vite.

## Requisitos

- Node.js 20 o superior
- npm

## Ejecutar

```bash
npm install
npm run dev
```

Abre la URL local que indique Vite (normalmente http://localhost:5173).

## Compilar para producción

```bash
npm run build
npm run preview
```

## Qué incluye

- Los 18 móviles de la tabla de la guía general y sus constantes G y P.
- Simulación discreta de movimiento con gravedad y vector de viento.
- Selector de mapas con Meta Mine A, Dragon A, Cozy Tower A, Nirvana A y Adium Root A; cada uno tiene dimensiones y calibración propias.
- Calibración guardada por ID de mapa; imágenes, escalas e históricos se mantienen aislados en `src/mapCalibration.ts`.
- Marcadores arrastrables para ubicar ambos móviles; distancia X, altura Y y dirección se calculan automáticamente.
- Integración de las posiciones del mapa con el simulador y el optimizador; cambiar el mapa conserva los parámetros del tiro.
- Dirección inicial del disparo independiente del objetivo (automática, izquierda o derecha), para tiros cuyo desplazamiento se invierte por el viento.
- Brújula interactiva para elegir la dirección del viento (0° derecha, 90° arriba, 180° izquierda y 270° abajo), con lectura de la captura del juego como referencia.
- Fuerza de viento entera ajustable por campo numérico o deslizador; ambos valores se aplican directamente a la fórmula física.
- Ángulo de disparo en grados enteros y cálculo automático de potencia hasta el máximo permitido.
- Búsqueda automática aproximada de combinaciones de ángulo/potencia.
- Ranking de soluciones por distancia mínima al objetivo.
- Visualización 2D SVG de la trayectoria.
- Guardado/carga local de la configuración en el navegador.

## Simulación

La aplicación estima las trayectorias usando los parámetros balísticos del móvil, la potencia calculada y el vector de viento. El ángulo del disparo se elige en grados enteros. La calibración de escala del mapa se gestiona por escenario y no se comparte entre mapas. El rumbo del viento sigue la orientación del juego: 0° derecha, 90° arriba, 180° izquierda y 270° abajo.

## Límites importantes de precisión

Esta primera versión implementa el modelo general documentado. No afirma modelar con precisión todas las mecánicas específicas de cada tipo de disparo. En particular:

- Boomer: hook/backshot y su rotación especial no están implementados.
- Nak: trayectoria subterránea de Shot 2 no implementada.
- Turtle: división de SS no implementada.
- BigFoot, Trico, Raon, Grub, Kalsiddon y otros: no se generan todas las subtrayectorias de proyectiles múltiples.
- J.Frog: comportamiento posterior al contacto con suelo no implementado.
- No se incluye colisión con el terreno, obstáculos, deformación del mapa ni redondeos internos del cliente.

Por ello, el resultado es una predicción del modelo base y debe validarse en partidas reales. Meta Mine A usa la captura de área jugable de 1000 × 171 px y su calibración empírica de 1.78 unidades del modelo por píxel. Dragon A usa una imagen de 3442 × 631 px y una escala inicial independiente de 0.55 unidades por píxel. Cozy Tower A usa una imagen del mismo tamaño y una escala independiente de 0.52 unidades por píxel. Nirvana A usa una imagen de 3442 × 631 px y una escala independiente de 0.485 unidades por píxel. Adium Root A usa una imagen del mismo tamaño y una escala independiente inicial de 0.498 unidades por píxel, ajustada con cinco tiros de Aduka Shot 2 y los centros medidos de las marcas roja (móvil) y azul (impacto). El ajuste deja un residuo aproximado de 46 píxeles RMS; los tiros 3 y 4 son los que más se apartan del modelo. Las alturas derivadas de las marcas son aproximadas y las calibraciones pueden refinarse con nuevos tiros reales. El simulador mide la distancia mínima sobre cada segmento de la trayectoria. No se incluyen colisiones ni deformación del terreno, por lo que las elevaciones irregulares del escenario no afectan la trayectoria simulada; tampoco se implementan por completo las mecánicas especiales de los móviles.

## Fuente

https://gb.sanjo-solutions.com/pt/guides/general
