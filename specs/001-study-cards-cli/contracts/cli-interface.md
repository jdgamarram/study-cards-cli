# CLI Interface Contract: study-cards

## Command Syntax

```
study-cards <file-path>
```

- `<file-path>`: Path to a `questions.md` file (required). Relative or absolute.

## Exit Codes

| Code | Meaning |
|------|---------|
| `0` | Session completed successfully (all rounds) |
| `1` | Error (file not found, empty file, parsing error, non-TTY) |

## Standard Streams

| Stream | Content |
|--------|---------|
| **stdout** | All interactive output: questions, prompts, feedback ("Correcto"/"Incorrecto"), summary |
| **stderr** | Error messages only. Exit code 1 accompanied by a message on stderr. |

## Interactive Protocol

The app runs in TTY mode only. The interaction follows a strict sequence:

1. **Banner**: Brief welcome message in Spanish
2. **Question loop** (round 1):
   ```
   Pregunta N: <question text>
   Tu respuesta:
   > [user types and presses Enter]
   [Correcto | Incorrecto. Respuesta correcta: <answer>]
   [press Enter to continue → next question]
   ```
3. **Inter-round transition** (if round 2 needed):
   ```
   ---
   Segunda ronda: preguntas falladas
   ---
   ```
4. **Question loop** (round 2 — subset of failed cards)
5. **Summary**:
   ```
   ---
   Resumen final
   Total: N
   Correctas: N
   Incorrectas: N
   ---
   ```

## Input

- Questions file format: Markdown file using `## ` as question delimiter.
  ```
  ## What is TypeScript?
  A typed superset of JavaScript.

  ## What is a closure?
  A function with access to its outer scope.
  ```
- Content before the first `## ` heading is ignored (permits a document title or intro).
- Content between `## ` headings (including multi-line) is the answer.
- Answers are plain text. Rich formatting is not supported.

## Error Messages (stderr, Spanish)

- File not found: `"Error: archivo no encontrado: <path>"`
- Empty file: `"Error: el archivo no contiene preguntas válidas"`
- No valid questions: `"Error: no se encontraron preguntas con el formato ## Pregunta"`
- Non-TTY: `"Error: se requiere una terminal interactiva"`
