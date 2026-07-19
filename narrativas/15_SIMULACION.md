---
columna: SIMULACION
cat: SIM
nodos_cubiertos: 12
periodo: 1947 → 2027
---

# SIMULACIÓN · Del dado de von Neumann al mundo sintético

> Desde la primera predicción meteorológica numérica hasta los modelos que aprenden a pronosticar a partir de observaciones: la simulación pasa de programarse por completo a combinar ecuaciones, datos y aprendizaje.

## El arco

La simulación como disciplina computacional nace en el Manhattan Project con Monte Carlo: usar la aleatoriedad para aproximar problemas que no tienen una solución analítica manejable. En ocho décadas recorre meteorología (1950), diseño de circuitos (1973), dinámica de fluidos en ingeniería aeronáutica, física en tiempo real para videojuegos, gemelos digitales industriales y modelos aprendidos de datos. Aardvark Weather (2025) cierra aquí un arco preciso: de una previsión de 24 horas que ocupaba 24 horas de ENIAC a un sistema de aprendizaje que transforma observaciones en pronósticos globales y locales. Estos modelos no invalidan la simulación científica ni su verificación: cambian la composición de la cadena y abren nuevas preguntas sobre generalización, trazabilidad y operación. El patrón: cuando mejoran el cómputo y los métodos, nuevos fenómenos pasan de “imposibles de simular” a “simulables en tiempo útil”.

## La cadena

### 1947 · Monte Carlo — Ulam y von Neumann

**Stanislaw Ulam** (Los Alamos) concibe el método Monte Carlo recuperándose de una enfermedad en 1946. Estudiando solitario, se pregunta: ¿cuál es la probabilidad de que salga un cierto orden de cartas? En lugar de calcularlo combinatoriamente, propone muestrear el espacio aleatoriamente. **John von Neumann** lo formaliza y lo aplica a cálculos de difusión de neutrones para la bomba. El nombre "Monte Carlo" lo elige Ulam en honor al casino de Mónaco.

El método: si no puedes integrar una función analíticamente, muestrea muchos puntos aleatorios y promedia. Con suficientes muestras, el promedio converge al valor real. Funciona en 100 dimensiones igual que en 2.

**Conduce a:** Meteorología numérica en ENIAC (1950) · **Depende de:** [[03_ARQUITECTURA#1945 · Programa almacenado]] — es el mismo equipo del Manhattan Project

---

### 1950 · Weather (ENIAC) — Charney, Fjørtoft, von Neumann

**Jules Charney** (MIT), **Ragnar Fjørtoft** (meteorólogo noruego) y **John von Neumann** ejecutan la primera predicción meteorológica numérica en ENIAC (abril 1950, Princeton). Calculan un pronóstico de 24 horas para Norteamérica usando ecuaciones de cuasi-geostrofía simplificadas. El cálculo tarda 24 horas — el mismo tiempo que predice.

En 1955, la **Joint Numerical Weather Prediction Unit** (USAF + USNavy + USWB) ya produce predicciones operacionales diarias. El tiempo de cómputo cae por debajo del tiempo real a finales de los 50.

**Conduce a:** CFD industrial (1989) · **Depende de:** Monte Carlo (1947), [[04_ELECTRONICA#1946 · ENIAC]] como hardware

---

### 1973 · SPICE — Donald Pederson

**Donald Pederson** y equipo en **UC Berkeley** crean SPICE (Simulation Program with Integrated Circuit Emphasis): simulador de circuitos analógicos y digitales. Open source desde el primer día — Pederson insiste en que el código sea público para facilitar la adopción universitaria.

SPICE resuelve las ecuaciones diferenciales de los componentes electrónicos (transistores, condensadores, resistencias) y predice el comportamiento del circuito antes de fabricarlo. Antes de SPICE, los diseñadores de chips construían prototipos físicos para cada iteración — proceso lento y caro.

SPICE y sus variantes se convierten en una referencia de la simulación de circuitos. Las herramientas EDA actuales integran muchos otros métodos, pero la familia SPICE sigue siendo una pieza fundamental de la verificación analógica.

**Conduce a:** CFD industrial (1989) como paralelo de simulación especializada · **Depende de:** [[04_ELECTRONICA#1959 · Circuito integrado]] — SPICE nace para simular ICs

---

### 1989 · CFD industrial — Boeing y aeronáutica

**Computational Fluid Dynamics** se vuelve una herramienta industrial habitual en aeronáutica y automoción. El **Boeing 777** (certificado en 1995) suele citarse como el primer avión comercial diseñado íntegramente mediante ensamblaje digital, sin construir una maqueta física a escala completa para resolver interferencias de piezas. Eso no eliminó los ensayos físicos ni el túnel de viento: el diseño digital los complementó y redujo prototipos.

Los grupos de investigación clave: **NASA Ames**, grupos en Oxford, ONERA (Francia). Los códigos: FLUENT, OVERFLOW, CFL3D. La GPU todavía no existe como acelerador — estos cálculos corren en estaciones de trabajo SGI y superordenadores Cray.

**Conduce a:** PhysX/Bullet (2008) · **Depende de:** Weather/ENIAC (1950) como precursor metodológico

---

### 2002 · A New Kind of Science — Stephen Wolfram

**Stephen Wolfram** publica *A New Kind of Science* (may 2002): 1.197 páginas con la tesis de que reglas computacionales simples (autómatas celulares) generan complejidad arbitraria. La regla 30, un autómata de 3 colores con una regla de 3 bits, produce patrones que superan el test de aleatoriedad de NIST.

La tesis central: el universo es un autómata computacional. El cómputo es el lenguaje fundamental de la naturaleza, no la matemática diferencial.

El libro es polémico (Wolfram no cita suficiente trabajo previo, incluyendo el de **John Conway** con Game of Life). Pero conecta la tradición de autómatas autoreplicantes de **von Neumann** (1948) con la simulación moderna: si las reglas simples generan complejidad, quizá la realidad es una simulación de bajo nivel.

**Conduce a:** PhysX (2008) en paralelo · **Depende de:** [[03_ARQUITECTURA#1948 · Autómatas autoreplicantes]] (von Neumann)

---

### 2008 · PhysX · Bullet — NVIDIA / Erwin Coumans

**NVIDIA** adquiere Ageia Technologies (4 feb 2008) y libera PhysX como SDK gratuito. **Erwin Coumans** desarrolla **Bullet Physics** (open source, desde 2003): rigid bodies, soft bodies, colisiones. PhysX se ejecuta en GPU; Bullet corre en CPU.

El impacto no es el videojuego en sí — es que los motores de juego (Unreal Engine, Unity) los integran como infraestructura estándar. Esto convierte los motores de juego en simuladores físicos de propósito general. Años después, Boston Dynamics, Waymo y todos los proyectos de robótica autónoma usarán derivados de esta infraestructura para entrenar sus sistemas.

**Conduce a:** NVIDIA Omniverse (2021) · **Depende de:** CFD industrial (1989), A New Kind of Science (2002)

---

### 2021 · NVIDIA Omniverse — NVIDIA

**NVIDIA** lanza Omniverse en versión general (dic 2021): plataforma de gemelos digitales en tiempo real basada en **USD** (Universal Scene Description), el formato de escenas 3D creado por **Pixar**. Multi-usuario: varios ingenieros de lugares distintos colaboran en la misma simulación simultáneamente. Físicamente correcta: materiales PBR, iluminación ray-traced, simulación de fluidos integrada.

Los primeros adoptantes industriales: **BMW** simula la fábrica completa antes de mover una máquina real. **Boeing** simula el ensamblaje de aviones. **Foxconn** planifica la reorganización de líneas de producción.

**Conduce a:** Digital Twins mainstream (2022) · **Depende de:** PhysX (2008), [[12_PARALELISMO]] para el hardware de renderizado físico

---

### 2022 · Digital Twins mainstream — BMW, Boeing, Singapore

Los gemelos digitales pasan de proyecto piloto a práctica industrial estándar. **BMW iFactory**: cada fábrica tiene su clon digital completo actualizado en tiempo real — líneas de montaje, robots, flujo de materiales. Si se reorganiza la planta virtual, el sistema predice cuellos de botella antes de mover nada físico.

**Digital Singapore**: el gobierno de Singapur crea un gemelo digital de toda la isla — edificios, infraestructura, datos de sensores urbanos en tiempo real — para planificación urbanística y gestión de emergencias.

La fusión: el gemelo digital no es ya una visualización sino un entorno en el que se toman decisiones que después se ejecutan en el mundo físico.

**Conduce a:** World Models / Sora (2024) · **Depende de:** NVIDIA Omniverse (2021)

---

### 2024 · World Models · Sora — OpenAI, DeepMind

**OpenAI** presenta Sora (15 feb 2024): modelo generativo de vídeo capaz de producir clips de hasta un minuto en la demostración de investigación. Capta regularidades de movimiento y espacio a partir de datos, pero el propio informe reconoce fallos de física, causalidad y continuidad.

**Google DeepMind** publica Genie (paper arXiv, 23 feb 2024): modelo generativo entrenado en vídeos de plataformas 2D que produce entornos interactivos a partir de una imagen o una descripción, sin etiquetas de acciones durante el entrenamiento.

La transición conceptual no sustituye la simulación numérica: añade modelos aprendidos capaces de proponer escenarios o aproximar dinámicas donde escribir todas las reglas resulta costoso.

**Conduce a:** NVIDIA Cosmos (2025) · **Depende de:** Digital Twins (2022), [[11_IA#2023 · GPT-4]] y Transformer como motor generativo

---

### 2025 · Aardvark Weather — Allen, Markou y equipo

**Aardvark Weather**, publicado en *Nature* el 20 de marzo de 2025, integra en un único sistema de aprendizaje tareas que la predicción meteorológica convencional distribuye entre asimilación de observaciones, modelos numéricos y posprocesado. El trabajo transforma observaciones en pronósticos globales y locales y demuestra predicciones locales útiles de hasta diez días en las variables evaluadas.

La novedad no equivale a haber sustituido toda la meteorología operacional. El artículo presenta un sistema de investigación, con evaluaciones y dominios concretos; desplegar una predicción pública exige además calibración, vigilancia de extremos, infraestructura y responsabilidad institucional. Su importancia histórica reside en mostrar que una cadena científica construida durante setenta y cinco años puede reformularse de extremo a extremo mediante aprendizaje.

**Conduce a:** sistemas híbridos de previsión científica · **Depende de:** Weather/ENIAC (1950), CFD industrial (1989) y World Models (2024) en paralelo metodológico

---

### 2025 · NVIDIA Cosmos — NVIDIA

**NVIDIA** anuncia Cosmos en CES (6 ene 2025): una plataforma de modelos fundacionales de mundo, tokenizadores, filtros de seguridad y preparación acelerada de vídeo para desarrollar robots y vehículos autónomos. Sus modelos pueden generar o transformar vídeo condicionado por texto, imágenes y controles.

**Genesis** es otro proyecto, un motor físico open source publicado en diciembre de 2024 por un equipo independiente. No existe base documental para llamarlo “Genesis 2” ni para presentarlo como componente o sucesor de NVIDIA Cosmos; por eso se elimina esa fusión de la cronología.

La lógica operativa es ampliar datos reales con variaciones sintéticas, especialmente casos raros o peligrosos. Cosmos complementa simuladores deterministas como Isaac Sim y no garantiza por sí solo fidelidad física.

**Conduce a:** Foundation Simulation (2027) · **Depende de:** World Models (2024), [[08_ROBOTICA#2024 · Robot Foundation Models]]

---

### 2027 · Foundation simulation (esp.) — hipótesis editorial

Este nodo no describe un producto anunciado ni una fecha de entrega. Formula una hipótesis comprobable: que modelos multimodales, modelos de mundo y simuladores especializados puedan coordinarse mediante lenguaje natural para generar escenarios, elegir herramientas y contrastar predicciones.

La cautela es parte del argumento. Sora genera vídeo, AlphaFold predice estructuras y Cosmos amplía datos para IA física; ninguno simula por sí solo cualquier dominio ni garantiza validez causal. La convergencia plausible es una capa de orquestación entre modelos y solvers verificados, no una “física universal” aprendida.

**Conduce a:** nuevas interfaces para simulación asistida · **Depende de:** NVIDIA Cosmos (2025), [[11_IA#2021 · AlphaFold 2]] como caso científico distinto y [[08_ROBOTICA#2027 · Robot FM cross-embodiment (esp.)]] en paralelo

---

## Personas clave

| Año | Persona | Aportación | País/Institución |
|---|---|---|---|
| 1947 | Stanislaw Ulam | Concepción del método Monte Carlo | Los Alamos / Polonia-USA |
| 1947 | John von Neumann | Formalización matemática de Monte Carlo | Los Alamos / Princeton |
| 1950 | Jules Charney | Primera predicción meteorológica numérica | MIT |
| 1950 | Ragnar Fjørtoft | Predicción meteorológica ENIAC (meteorólogo) | Instituto Meteorológico Noruego |
| 1973 | Donald Pederson | Creó SPICE, simulación de circuitos | UC Berkeley |
| 2002 | Stephen Wolfram | A New Kind of Science, autómatas y complejidad | Wolfram Research |
| 2008 | Erwin Coumans | Bullet Physics (open source) | Sony / Google |
| 2025 | Anna Allen, Stratis Markou y Richard Turner | Aardvark Weather, predicción aprendida de extremo a extremo | University of Cambridge / Alan Turing Institute |

## Cross-column dependencies

Lo que esta columna **recibe** de otras columnas:
- ↗ De [[03_ARQUITECTURA#1948 · Autómatas autoreplicantes]] → von Neumann conecta autómatas con A New Kind of Science
- ↗ De [[04_ELECTRONICA#1946 · ENIAC]] → hardware para la primera predicción meteorológica (1950)
- ↗ De [[04_ELECTRONICA#1959 · Circuito integrado]] → SPICE nace para simular ICs
- ↗ De [[11_IA#2023 · GPT-4]] → habilita los World Models como modelos generativos de física
- ↗ De [[11_IA#2021 · AlphaFold 2]] → demuestra que la IA puede resolver problemas de simulación científica
- ↗ De [[13_CUANTICA#1982 · Simulación cuántica]] → Feynman propone simular física con física (paralelo conceptual con Monte Carlo)
- ↗ De [[12_PARALELISMO]] → GPUs como acelerador de CFD, Omniverse, Cosmos
- ↗ De [[08_ROBOTICA#2024 · Robot Foundation Models]] → π0 y RT-2 consumen simulación como fuente de datos de entrenamiento

Lo que esta columna **aporta** a otras columnas:
- ↘ De Omniverse/Digital Twins → habilita [[08_ROBOTICA#2024 · Humanoides comerciales]] (entrenamiento en entornos sintéticos)
- ↘ De NVIDIA Cosmos (2025) → habilita [[08_ROBOTICA#2027 · Robot FM cross-embodiment (esp.)]] (datos sintéticos a escala)
- ↘ De Foundation Simulation (2027) → paralelo con [[08_ROBOTICA#2027 · Robot FM cross-embodiment (esp.)]] (misma frontera)
- ↘ De PhysX/Bullet → motores de juego como infraestructura de simulación física general
- ↘ De Aardvark Weather (2025) → caso de estudio para [[11_IA]] sobre sistemas científicos de extremo a extremo

## Lectura siguiente

- Si te interesa la robótica que usa estas simulaciones → [[08_ROBOTICA]]
- Si te interesa la IA que aprende a simular mundos → [[11_IA]]
- Si te interesa la supercomputación que ejecuta estas simulaciones → [[14_SUPERCOMPUTACION]]

## Fuente

Datos extraídos del grafo interactivo en https://zoopa.es/files/historia-computacion-hitos-20260423.html y contrastados en `data/research/ai-history-crosscheck-20260719.md`.
