[titiruta_360_objetivos_y_prompts.md](https://github.com/user-attachments/files/35531249/titiruta_360_objetivos_y_prompts.md)
# TitiRuta 360 — Movilidad Inteligente, Región Puno

## 1. Problemática

El transporte en la región Puno funciona de forma fragmentada y poco regulada:

| # | Problema | Evidencia / contexto |
|---|----------|----------------------|
| 1 | **Transporte urbano sin control efectivo** | Cobros informales (S/ 1.50 vs. tarifa oficial S/ 1.00), incumplimiento del medio pasaje escolar/universitario (Indecopi sancionó a 9 empresas), sobreoferta de unidades pequeñas. La Ordenanza N.º 106-2026 está vigente, pero falta el Plan Regulador de Rutas y la fiscalización. |
| 2 | **Déficit de infraestructura vial** | ~46 % de vías urbanas de Puno sin asfaltar; congestión y deterioro en ejes de Juliaca (Av. Circunvalación). |
| 3 | **Vulnerabilidad del transporte lacustre** | El descenso del nivel del Titicaca amenaza la operatividad del muelle de Puno y la conexión con las islas. |
| 4 | **Desconexión intermodal turística** | Sin rutas alimentadoras ni información unificada entre el Aeropuerto de Juliaca, Puno y los circuitos (Uros, Sillustani, Chucuito, Capachica, Lampa). |

**Problema central:** los ciudadanos y turistas no cuentan con un sistema integrado, transparente y verificable de movilidad; las autoridades no tienen datos ni herramientas para fiscalizar.

## 2. Objetivos

### Objetivo general
Desarrollar una plataforma de software (frontend + backend) que integre información, fiscalización y planificación del transporte urbano, lacustre e intermodal en la región Puno, de forma transparente y verificable.

### Objetivos específicos
1. **Transparentar tarifas:** calcular el pasaje oficial (normal, medio pasaje escolar/universitario) y permitir denunciar cobros indebidos.
2. **Fiscalizar rutas:** monitorear unidades por GPS y detectar recortes de ruta mediante geocercas (p. ej. Alto Puno, Salcedo).
3. **Integrar el modo lacustre:** mostrar estado del muelle, nivel del lago y horarios de lanchas.
4. **Conectar turismo y ciudad:** planificar viajes Aeropuerto Juliaca → Puno → Lago → Circuitos y emitir un pase intermodal con QR.
5. **Apoyar la decisión municipal:** ofrecer un panel de control con denuncias, alertas, estadísticas y actas sancionadoras exportables en PDF.
6. **Garantizar un producto de software real:** arquitectura cliente-servidor, base de datos, API documentada y pruebas básicas.

## 3. Solución propuesta

**TitiRuta 360** tiene tres módulos:

- **App Ciudadano & Turista:** mapa en vivo, calculadora de tarifas, denuncias, planificador intermodal, pase QR.
- **Corredor Intermodal & Titicaca:** rutas turísticas, horarios de lanchas, estado del muelle.
- **Centro de Control Municipal:** alertas de geocerca, gestión de denuncias, actas en PDF, analítica.

### Arquitectura sugerida

```
Frontend (React/Vue + Leaflet)  ⇄  API REST (Node/Express o FastAPI)  ⇄  PostgreSQL (+PostGIS opcional)
                                     │
                                     ├─ WebSocket: posiciones GPS simuladas en tiempo real
                                     ├─ Servicio QR (generación y validación)
                                     └─ Servicio PDF (actas, pases, reportes)
```

### Modelo de datos mínimo
`usuarios`, `empresas`, `rutas`, `vehiculos`, `posiciones_gps`, `tarifas`, `denuncias`, `actas`, `pases_qr`, `horarios_lanchas`, `estado_muelle`.

### Endpoints clave (ejemplo)
| Método | Ruta | Función |
|--------|------|---------|
| GET | `/api/vehiculos` | Posiciones actuales |
| POST | `/api/tarifas/calcular` | Tarifa según tipo de usuario, ruta y modalidad |
| POST | `/api/denuncias` | Registrar denuncia (con evidencia) |
| GET | `/api/denuncias` | Listado para el panel municipal |
| POST | `/api/actas` | Emitir acta sancionadora |
| GET | `/api/actas/:id/pdf` | Descargar acta en PDF |
| POST | `/api/viajes/planificar` | Itinerario intermodal |
| POST | `/api/pases` | Generar pase intermodal con QR |
| GET | `/api/pases/:codigo/validar` | Validar QR |
| GET | `/api/lago/estado` | Nivel del lago y estado del muelle |
| GET | `/api/estadisticas` | Indicadores del panel |

## 4. Funcionalidades que faltan o deben recuperarse

### Frontend
- [ ] Generación de **QR** del pase intermodal (y lector/validador de QR)
- [ ] **Exportar a PDF**: pase de viaje, denuncia, acta sancionadora, reporte municipal
- [ ] Calculadora de tarifas completa: normal, medio pasaje, tarifa por tramo, recargo por combustible (configurable)
- [ ] Cálculo de **tiempo y distancia** de rutas, costo total del viaje intermodal y estimación de **CO₂ ahorrado**
- [ ] Formulario de denuncia con foto, placa, empresa, ruta y ubicación
- [ ] Filtros por empresa, ruta, zona y estado de denuncia
- [ ] Gráficos de estadísticas (denuncias por empresa, por zona, por mes)
- [ ] Diseño responsive/móvil y modo offline básico
- [ ] Manejo de errores, estados de carga y validación de formularios

### Backend
- [ ] Autenticación por roles (ciudadano, fiscalizador, administrador)
- [ ] CRUD de rutas, empresas y vehículos
- [ ] Lógica de geocercas (detectar salida de ruta)
- [ ] Simulador de GPS que alimente la base de datos y el WebSocket
- [ ] Persistencia de denuncias, actas y pases con historial
- [ ] Documentación de API (Swagger/OpenAPI) y datos semilla (seed)

### Entregables del concurso
- [ ] README con instalación en 1 comando (`docker compose up` o `npm run dev`)
- [ ] Árbol de problemas y guion de sustentación (2 min)
- [ ] Modo demo: botón para simular alerta de recorte de ruta

## 5. Plan sugerido para el tiempo del concurso (2 horas)

| Tiempo | Actividad |
|--------|-----------|
| 0:00–0:15 | Esquema de BD, API y estructura del proyecto |
| 0:15–0:50 | Backend: tarifas, denuncias, vehículos simulados, QR, PDF |
| 0:50–1:30 | Frontend: mapa, calculadora, denuncias, planificador, panel |
| 1:30–1:50 | Integración, datos semilla y pruebas del flujo completo |
| 1:50–2:00 | Ensayo de la demo y sustentación |

---

## 6. Prompts mejorados (versiones cortas)

### Prompt 1 — Definir el enfoque
**Original:** *"se me da la problematización del transporte en la región de Puno en Perú, en el contexto actual, en qué te enfocarías en solucionar, mejorar la conectividad en puntos o recorridos turísticos o qué más me propones"*

**Mejorado:**
```
Problemática: transporte en la región Puno (Perú), contexto actual.
Compara 3-4 enfoques de solución (p. ej. turismo intermodal, fiscalización urbana,
transporte rural, plataforma digital) y recomienda uno, con pros, contras y viabilidad.
```

### Prompt 2 — Generar la solución
**Original:** *"se me da la problemática transporte en la región de Puno, dame una solución, con su problemática y todo, debo generar una solución en dos horas, una implementación completa y funcional"*

**Mejorado:**
```
Concurso de vibe coding (Ing. de Sistemas). Tema: transporte en la región Puno.
Entrégame: problemática, objetivos, solución y una implementación funcional
que pueda construir en 2 horas.
```

### Prompt 3 — Convertirlo en proyecto real (el que necesitas ahora)
```
Convierte TitiRuta 360 (HTML de un solo archivo) en un proyecto de software real:
- Backend: API REST + base de datos + WebSocket para GPS simulado.
- Frontend: app web con mapa (Leaflet), calculadora de tarifas, denuncias,
  planificador intermodal y panel municipal.
- Recupera y agrega: generación/validación de QR, exportar PDF (pase, denuncia,
  acta), cálculo de tarifas, tiempo, distancia y CO₂.
Estructura por carpetas, datos semilla, README con instalación y modo demo.
Entrega el código archivo por archivo.
```

### Prompt 4 — Mejorar por partes (más efectivo que pedir todo de una vez)
```
Dame solo el backend de TitiRuta 360: modelo de datos, endpoints y simulador de GPS.
```
```
Ahora el frontend, consumiendo esa API: [módulo]. Incluye validaciones y estados de error.
```
```
Agrega QR y exportación a PDF para pases, denuncias y actas.
```

### Consejos para prompts
1. **Una tarea por prompt** y encadénalas (backend → frontend → extras).
2. **Indica el stack** que quieres (p. ej. React + Node + PostgreSQL) para evitar resultados de un solo archivo.
3. **Lista las funciones obligatorias** (QR, PDF, cálculos) para que no se pierdan entre versiones.
4. **Pide un formato de salida** concreto: estructura de carpetas y código por archivo.
