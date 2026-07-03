# study-cards-cli

CLI minimalista para estudiar flashcards desde archivos Markdown, con **interfaz gráfica React** opcional.

Lee un archivo `.md` con preguntas en formato `##`, ejecuta una sesión interactiva de estudio con dos rondas, y muestra un resumen final.

## Requisitos

- Node.js 22 LTS+

## Instalación

```bash
cd study-cards-cli
npm install
cd gui && npm install && cd ..
```

## Uso

Crea un archivo con tus preguntas:

```markdown
## Capital de Francia?
Paris

## 2 + 2?
4
```

### CLI (terminal)

```bash
npm start mis-preguntas.md
```

### Interfaz gráfica (React)

```bash
npm start gui mis-preguntas.md
```

Abre automáticamente el navegador en `http://127.0.0.1` con un puerto aleatorio.

#### Funcionalidades de la GUI

- **Navegación**: ← Anterior / Siguiente → con teclado (flechas izquierda/derecha) o botones
- **Voltear carta**: clic, Enter o Espacio para revelar la respuesta
- **Estudio**: haz clic en "Comenzar Estudio", escribe tu respuesta y presiona Enter
- **Feedback**: Correcto / Incorrecto con la respuesta correcta
- **Segunda ronda**: automática con las cartas falladas
- **Resumen**: al completar todas las rondas
- **Administrar cartas**: crea, edita y elimina cartas desde la GUI (los cambios se persisten en el archivo Markdown)

### Flujo de la sesión

1. Se muestran las preguntas una por una
2. Escribís tu respuesta y presionás Enter
3. Feedback inmediato: **Correcto!** o **Incorrecto** con la respuesta correcta
4. Si hay respuestas incorrectas, se inicia una **segunda ronda** automática solo con las falladas
5. Al final se muestra un resumen con totales

### Formato del archivo

- Las preguntas se definen con `## ` (heading nivel 2)
- La respuesta es el contenido entre una pregunta y la siguiente
- Se ignoran los contenidos antes del primer `## `

## Ejemplo

```bash
npm start test-fixtures/sample-questions.md
npm start gui test-fixtures/sample-questions.md
```

## Tests

```bash
npm test
```

57 tests (39 unit + 4 integration + 14 GUI).

## Linter

```bash
npm run lint
npm run lint:fix   # Corregir automáticamente
```

## Comandos

| Comando | Descripción |
|---------|-------------|
| `npm start <archivo>` | Iniciar sesión de estudio (CLI) |
| `npm start gui <archivo>` | Iniciar sesión de estudio (GUI React) |
| `npm test` | Ejecutar tests |
| `npm run lint` | Verificar código con Biome |
| `npm run lint:fix` | Corregir automáticamente errores de formato |
| `cd gui && npm run build` | Compilar la GUI React |
| `cd gui && npm run dev` | Servidor de desarrollo Vite |

## Estructura del proyecto

```
src/
├── parser/markdown.ts    # Parsea Markdown → Card[] y escribe Card[] → Markdown
├── core/
│   ├── types.ts          # Interfaces del dominio
│   ├── evaluator.ts      # Comparación exact-match
│   └── session.ts        # Orquestación de rondas
├── gui/
│   ├── server.ts         # Servidor HTTP (API + static files)
│   └── api/
│       ├── cards.ts      # CRUD de cartas sobre el archivo Markdown
│       └── session.ts    # API de sesión de estudio
└── cli/
    ├── index.ts          # Entry point
    └── display.ts        # Formateo en español
gui/                      # Aplicación React (Vite + TypeScript)
├── src/
│   ├── App.tsx           # Componente principal con enrutamiento de vistas
│   ├── hooks/
│   │   ├── useCards.ts   # Hook para obtener cartas del API
│   │   └── useSession.ts # Hook para manejar sesión de estudio
│   └── components/
│       ├── CardFlip.tsx  # Tarjeta con animación de volteo 3D
│       ├── CardList.tsx  # Navegación de cartas (anterior/siguiente)
│       ├── StudySession.tsx  # Interfaz de estudio (pregunta/respuesta)
│       ├── Summary.tsx   # Resumen de resultados
│       ├── CardEditor.tsx # Modal para crear/editar cartas
│       ├── CardManagement.tsx # Administración de cartas (CRUD)
│       └── ErrorBoundary.tsx  # Captura de errores en React
├── tests/
│   ├── gui/
│   │   ├── api.test.ts   # Tests de API (cartas + sesión)
│   │   └── server.test.ts # Tests del servidor HTTP
│   ├── unit/             # Tests unitarios
│   └── integration/      # Tests de integración
```

## Licencia

MIT
