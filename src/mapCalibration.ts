export type CalibrationShot = {
  player: { x: number; y: number }
  impact: { x: number; y: number }
  angle: number
  powerRange: readonly [number, number]
  wind: number
  windAngle: number
  direction?: 1 | -1
}

export type MapCalibration = {
  id: string
  name: string
  image: string
  imageWidth: number
  imageHeight: number
  modelUnitsPerImagePixel: number
  calibrationShots: readonly CalibrationShot[]
  calibrationNote?: string
}

// Calibration is keyed by map ID so new maps add independent entries without
// replacing existing map data. Keep validated calibration shots with each map.
export const MAP_CALIBRATIONS: Record<string, MapCalibration> = {
  'meta-mine-a': {
    id: 'meta-mine-a',
    name: 'Meta Mine A',
    image: './maps/meta-mine-a.png',
    imageWidth: 1000,
    imageHeight: 171,
    modelUnitsPerImagePixel: 1.78,
    calibrationShots: [
      { player: { x: 877, y: 41 }, impact: { x: 635, y: 47 }, angle: 71, powerRange: [2.25, 2.3], wind: 7, windAngle: 358 },
      { player: { x: 674, y: 56 }, impact: { x: 247, y: 63 }, angle: 55, powerRange: [2.03, 2.05], wind: 13, windAngle: 155 },
      { player: { x: 527, y: 61 }, impact: { x: 353, y: 50 }, angle: 82, powerRange: [3.2, 3.25], wind: 11, windAngle: 290 },
    ],
  },
  'dragon-a': {
    id: 'dragon-a',
    name: 'Dragon A',
    image: './maps/dragon-a.png',
    imageWidth: 3442,
    imageHeight: 631,
    modelUnitsPerImagePixel: 0.55,
    calibrationNote: 'Escala estimada usando cinco tiros de Aduka Shot 2; las posiciones de las X se midieron aproximadamente en las capturas.',
    calibrationShots: [
      { player: { x: 1040, y: 350 }, impact: { x: 2040, y: 470 }, angle: 35, powerRange: [1.99, 1.99], wind: 20, windAngle: 225, direction: 1 },
      { player: { x: 1240, y: 340 }, impact: { x: 2740, y: 260 }, angle: 59, powerRange: [3, 3], wind: 21, windAngle: 225, direction: 1 },
      { player: { x: 1280, y: 340 }, impact: { x: 960, y: 340 }, angle: 85, powerRange: [4, 4], wind: 21, windAngle: 225, direction: 1 },
      { player: { x: 1600, y: 500 }, impact: { x: 70, y: 120 }, angle: 55, powerRange: [2.97, 2.97], wind: 17, windAngle: 300, direction: -1 },
      { player: { x: 1700, y: 480 }, impact: { x: 1220, y: 350 }, angle: 70, powerRange: [2, 2], wind: 17, windAngle: 300, direction: -1 },
    ],
  },
  'cozy-tower-a': {
    id: 'cozy-tower-a',
    name: 'Cozy Tower A',
    image: './maps/cozy-tower-a.png',
    imageWidth: 3442,
    imageHeight: 631,
    modelUnitsPerImagePixel: 0.52,
    calibrationNote: 'Calibración inicial independiente, usando la mediana de las escalas estimadas por separado en cinco tiros de Aduka Shot 2. La dispersión entre tiros es significativa.',
    calibrationShots: [
      { player: { x: 2415, y: 388 }, impact: { x: 994, y: 413 }, angle: 56, powerRange: [2, 2], wind: 17, windAngle: 102, direction: -1 },
      { player: { x: 2416, y: 392 }, impact: { x: 1646, y: 464 }, angle: 76, powerRange: [2.01, 2.01], wind: 17, windAngle: 102, direction: -1 },
      { player: { x: 2362, y: 383 }, impact: { x: 3097, y: 335 }, angle: 49, powerRange: [1.25, 1.3], wind: 18, windAngle: 102, direction: 1 },
      { player: { x: 2031, y: 477 }, impact: { x: 808, y: 388 }, angle: 55, powerRange: [1.85, 1.85], wind: 11, windAngle: 110, direction: -1 },
      { player: { x: 1745, y: 463 }, impact: { x: 249, y: 290 }, angle: 50, powerRange: [2.18, 2.22], wind: 10, windAngle: 110, direction: -1 },
    ],
  },
  'nirvana-a': {
    id: 'nirvana-a',
    name: 'Nirvana A',
    image: './maps/nirvana-a.png',
    imageWidth: 3442,
    imageHeight: 631,
    modelUnitsPerImagePixel: 0.485,
    calibrationNote: 'Escala independiente ajustada con cinco tiros de Aduka Shot 2. La marca azul indica al móvil y la verde el impacto.',
    calibrationShots: [
      { player: { x: 1808, y: 381 }, impact: { x: 2334, y: 412 }, angle: 78, powerRange: [2, 2], wind: 0, windAngle: 30, direction: 1 },
      { player: { x: 2136, y: 335 }, impact: { x: 3308, y: 294 }, angle: 54, powerRange: [2, 2], wind: 5, windAngle: 180, direction: 1 },
      { player: { x: 2286, y: 397 }, impact: { x: 880, y: 372 }, angle: 84, powerRange: [4, 4], wind: 4, windAngle: 180, direction: -1 },
      { player: { x: 1133, y: 348 }, impact: { x: 755, y: 380 }, angle: 37, powerRange: [1, 1], wind: 25, windAngle: 350, direction: -1 },
      { player: { x: 1086, y: 353 }, impact: { x: 2668, y: 344 }, angle: 62, powerRange: [2, 2], wind: 26, windAngle: 350, direction: 1 },
    ],
  },
  'adium-root-a': {
    id: 'adium-root-a',
    name: 'Adium Root A',
    image: './maps/adium-root-a.png',
    imageWidth: 3442,
    imageHeight: 631,
    modelUnitsPerImagePixel: 0.498,
    calibrationNote: 'Escala inicial independiente ajustada con cinco tiros de Aduka Shot 2. Marcas medidas por el centro de las X; los tiros 3 y 4 tienen mayor residuo frente al modelo base.',
    calibrationShots: [
      { player: { x: 1478, y: 469 }, impact: { x: 2931, y: 366 }, angle: 51, powerRange: [2.48, 2.48], wind: 13, windAngle: 235, direction: 1 },
      { player: { x: 1327, y: 499 }, impact: { x: 103, y: 251 }, angle: 35, powerRange: [2.48, 2.48], wind: 14, windAngle: 235, direction: -1 },
      { player: { x: 931, y: 427 }, impact: { x: 2664, y: 428 }, angle: 64, powerRange: [3, 3], wind: 14, windAngle: 235, direction: 1 },
      { player: { x: 1883, y: 478 }, impact: { x: 871, y: 440 }, angle: 83, powerRange: [3, 3], wind: 7, windAngle: 160, direction: -1 },
      { player: { x: 2046, y: 484 }, impact: { x: 3337, y: 176 }, angle: 48, powerRange: [2.45, 2.45], wind: 14, windAngle: 266, direction: 1 },
    ],
  },
  'miramo-town-a': {
    id: 'miramo-town-a',
    name: 'Miramo Town A',
    image: './maps/miramo-town-a.png',
    imageWidth: 3442,
    imageHeight: 631,
    modelUnitsPerImagePixel: 0.50,
    calibrationNote: 'Calibración inicial independiente usando cinco tiros de Aduka Shot 2. Las marcas roja y azul representan el móvil y el impacto, medidos por el centro de las X. El mapa tiene desnivel central y puede necesitar ajuste por el rediseño del terreno extremo.',
    calibrationShots: [
      { player: { x: 2950, y: 425 }, impact: { x: 1033, y: 247 }, angle: 75, powerRange: [3, 3], wind: 8, windAngle: 35, direction: -1 },
      { player: { x: 2721, y: 392 }, impact: { x: 1033, y: 247 }, angle: 63, powerRange: [2, 2], wind: 2, windAngle: 82, direction: -1 },
      { player: { x: 2158, y: 433 }, impact: { x: 533, y: 346 }, angle: 51, powerRange: [2, 2], wind: 9, windAngle: 247, direction: -1 },
      { player: { x: 1320, y: 330 }, impact: { x: 1898, y: 211 }, angle: 58, powerRange: [2, 2], wind: 9, windAngle: 250, direction: 1 },
      { player: { x: 1320, y: 290 }, impact: { x: 2465, y: 220 }, angle: 69, powerRange: [1, 1], wind: 10, windAngle: 250, direction: 1 },
    ],
  },
  'sea-of-hero-a': {
    id: 'sea-of-hero-a',
    name: 'Sea Of Hero A',
    image: './maps/sea-of-hero-a.png',
    imageWidth: 3442,
    imageHeight: 631,
    modelUnitsPerImagePixel: 0.45,
    calibrationNote: 'Calibración inicial independiente ajustada con cinco tiros de Aduka Shot 2. Las marcas X roja y azul se midieron por su intersección exacta. El terreno extremo tiene mayor altura y el campanario eleva el punto de impacto del tiro 4.',
    calibrationShots: [
      { player: { x: 1116, y: 564 }, impact: { x: 232, y: 263 }, angle: 75, powerRange: [3, 3], wind: 13, windAngle: 30, direction: -1 },
      { player: { x: 1103, y: 562 }, impact: { x: 395, y: 292 }, angle: 61, powerRange: [1.5, 1.5], wind: 25, windAngle: 156, direction: -1 },
      { player: { x: 1289, y: 562 }, impact: { x: 2242, y: 571 }, angle: 67, powerRange: [3, 3], wind: 24, windAngle: 157, direction: 1 },
      { player: { x: 1381, y: 530 }, impact: { x: 3275, y: 139 }, angle: 51, powerRange: [3, 3], wind: 21, windAngle: 210, direction: 1 },
      { player: { x: 604, y: 247 }, impact: { x: 1058, y: 550 }, angle: 60, powerRange: [1, 1], wind: 0, windAngle: 34, direction: 1 },
    ],
  },
  'dummy-slope-a': {
    id: 'dummy-slope-a',
    name: 'Dummy Slope A',
    image: './maps/dummy-slope-a.png',
    imageWidth: 3442,
    imageHeight: 631,
    modelUnitsPerImagePixel: 0.44,
    calibrationNote: 'Calibración inicial independiente ajustada conjuntamente con cinco tiros de Aduka Shot 2; las X roja y azul se midieron por su intersección. El tiro 3 presenta mayor residuo frente al modelo. El terreno central es más bajo y no llega a los extremos del mapa.',
    calibrationShots: [
      { player: { x: 3119, y: 252.5 }, impact: { x: 503.5, y: 437 }, angle: 33, powerRange: [3, 3], wind: 23, windAngle: 352, direction: -1 },
      { player: { x: 3180, y: 260 }, impact: { x: 2177.5, y: 453.5 }, angle: 83, powerRange: [4, 4], wind: 4, windAngle: 37, direction: -1 },
      { player: { x: 2640.5, y: 429 }, impact: { x: 2212.5, y: 460.5 }, angle: 30, powerRange: [1, 1], wind: 4, windAngle: 37, direction: -1 },
      { player: { x: 2633, y: 429 }, impact: { x: 980.5, y: 509 }, angle: 42, powerRange: [2, 2], wind: 14, windAngle: 202, direction: -1 },
      { player: { x: 1884, y: 430 }, impact: { x: 2942.5, y: 320.5 }, angle: 65, powerRange: [2, 2], wind: 7, windAngle: 100, direction: 1 },
    ],
  },
}

export function mapDeltaToModelUnits(delta: number, imagePixels: number, calibration: MapCalibration): number {
  return delta * imagePixels * calibration.modelUnitsPerImagePixel
}
