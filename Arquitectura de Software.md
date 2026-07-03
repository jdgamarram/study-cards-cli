# Arquitectura de Software

## ¿Qué es la Arquitectura de Software?

Es la estructura fundamental de un sistema de software: las decisiones de alto nivel sobre organización de componentes, sus relaciones, y los principios que guían su diseño y evolución.

> *"La arquitectura son las decisiones importantes sobre la organización de un sistema de software."* — Martin Fowler

---

## Principios Fundamentales

### 1. Separación de Concerns (SoC)
Dividir el sistema en módulos con responsabilidades bien definidas y mínimo solapamiento.

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  Parser      │    │  Core        │    │  CLI / UI    │
│  (leer .md)  │───▶│  (lógica)    │───▶│  (mostrar)   │
└──────────────┘    └──────────────┘    └──────────────┘
```

### 2. Principio de Responsabilidad Única (SRP)
Cada módulo/clase/función debe tener una única razón para cambiar.

### 3. YAGNI (You Ain't Gonna Need It)
No agregues funcionalidad hasta que sea necesaria. Evita sobre-ingeniería.

### 4. DRY (Don't Repeat Yourself)
Cada pieza de conocimiento debe tener una representación única, no ambigua.

### 5. Acoplamiento Débil, Cohesión Fuerte
- **Bajo acoplamiento**: los módulos dependen poco entre sí
- **Alta cohesión**: cada módulo agrupa elementos relacionados

### 6. Principio de Inversión de Dependencias (DIP)
Módulos de alto nivel no deben depender de módulos de bajo nivel. Ambos deben depender de abstracciones.

---

## Estilos Arquitectónicos Comunes

| Estilo | Descripción | Cuándo usarlo |
|--------|------------|---------------|
| **Capas (Layered)** | Separación horizontal (presentación, negocio, datos) | CRUD, apps empresariales |
| **Hexagonal / Ports & Adapters** | Core aislado de infraestructura mediante puertos | Apps que cambian de DB/UI |
| **Microservicios** | Servicios independientes desplegables por separado | Equipos grandes, escalado independiente |
| **Event-Driven** | Componentes se comunican mediante eventos | Sistemas reactivos, streaming |
| **CQRS** | Separación de comandos (escritura) y consultas (lectura) | Lectura/escritura con cargas distintas |
| **Arquitectura Limpia (Clean Architecture)** | Capas concéntricas con reglas de dependencia hacia adentro | Proyectos que priorizan testabilidad |

### Clean Architecture (Diagrama Conceptual)

```
┌─────────────────────────────────────┐
│        Frameworks & Drivers         │
│  ┌───────────────────────────────┐  │
│  │  Interface Adapters           │  │
│  │  ┌───────────────────────┐   │  │
│  │  │  Application Logic    │   │  │
│  │  │  ┌───────────────┐   │   │  │
│  │  │  │  Domain/Entities│   │   │  │
│  │  │  └───────────────┘   │   │  │
│  │  └───────────────────────┘   │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

---

## Decisiones Arquitectónicas (ADRs)

Una **ADR (Architecture Decision Record)** documenta una decisión importante:

```markdown
# ADR-001: Usar parser Markdown custom en vez de librería externa

## Contexto
Necesitamos parsear archivos .md con formato ## para flashcards.

## Decisión
Implementar parser propio (~50 líneas) en vez de marked/remark.

## Consecuencias
+ Zero dependencias externas (YAGNI)
+ Fácil de modificar para el formato específico
- No soporta Markdown complejo (tablas, listas)
```

---

## Patrones de Diseño Relacionados

| Patrón | Propósito |
|--------|-----------|
| **Repository** | Abstraer el almacenamiento de datos |
| **Factory** | Crear objetos sin exponer la lógica de creación |
| **Strategy** | Intercambiar algoritmos en tiempo de ejecución |
| **Observer** | Notificar cambios a múltiples componentes |
| **Adapter** | Convertir interfaz de una clase en otra esperada |

---

## Testing y Arquitectura

Una buena arquitectura hace que el testing sea fácil:

- **Unit tests**: prueban lógica de negocio sin I/O (core)
- **Integration tests**: prueban interacción entre módulos
- **E2E tests**: prueban el sistema completo

> Regla del **Testable Architecture**: si es difícil de testear, es mala arquitectura.

---

## Referencias

- *Clean Architecture* — Robert C. Martin
- *Building Evolutionary Architectures* — Neal Ford, Rebecca Parsons
- *Fundamentals of Software Architecture* — Mark Richards, Neal Ford
- [The Architecture of Open Source Applications](https://aosabook.org/)
