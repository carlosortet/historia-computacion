# Prólogo

## Chicago, 1943: una neurona hecha de lógica

---

En 1943, el neurofisiólogo **Warren McCulloch** y el joven matemático autodidacta **Walter Pitts** publicaron un artículo que adquiriría una influencia duradera: *A Logical Calculus of the Ideas Immanent in Nervous Activity*. El trabajo nació en el entorno intelectual de Chicago donde neurofisiología, lógica y biofísica matemática empezaban a compartir preguntas.

McCulloch y Pitts propusieron idealizar las neuronas como unidades binarias —disparar o no disparar— y estudiar redes de esas unidades mediante el cálculo proposicional. La simplificación era extrema y no describía toda la biología de una neurona. Precisamente por eso resultaba fértil: convertía una pregunta sobre el sistema nervioso en otra sobre lo que una red formal podía computar.

El artículo apareció ese mismo año en el *Bulletin of Mathematical Biophysics*, una revista especializada en el cruce que lo había hecho posible.

Ochenta y tres años después, el artículo ocupa un lugar reconocible en la genealogía de las redes neuronales. No contiene el aprendizaje profundo actual ni conduce a él por una sola línea, pero ayuda a establecer una idea decisiva: una red de unidades simples puede estudiarse como un sistema de cómputo.

McCulloch y Pitts no podían imaginar un ordenador personal, internet o un teléfono móvil. Tampoco estaban escribiendo un plano del aprendizaje profundo. Estaban construyendo un puente conceptual entre disciplinas, uno que otros transformarían durante décadas.

---

Si te detienes a pensarlo, hay algo en esta historia que no encaja.

Estamos acostumbrados a contarnos el progreso como si fuera obra de visionarios: gente que vio el futuro antes que nadie y se puso a construirlo. Edison vio la electricidad doméstica. Ford vio el coche para todos. Jobs vio el smartphone. Todos los relatos importantes de la innovación tienen, al final, un héroe con un plan.

Pero McCulloch y Pitts no tenían un plan para construir la IA actual. Ni siquiera disponían de un ordenador electrónico de propósito general. La palabra *computadora* aún designaba también a las personas —muchas de ellas mujeres— que hacían cálculos para la ciencia y el esfuerzo bélico. McCulloch estudiaba el sistema nervioso; Pitts aportaba herramientas lógicas. Perseguían preguntas propias de su tiempo. Décadas de trabajo posterior convertirían parte de aquella abstracción en una genealogía técnica mucho más amplia.

Esto no es una excepción. Es el patrón.

---

En 1847, George Boole empezó a publicar su intento de expresar el razonamiento mediante álgebra; en 1854 lo desarrolló en *The Laws of Thought*. Murió a los cuarenta y nueve años sin ver la lógica booleana convertida en infraestructura técnica. En 1937, Claude Shannon, estudiante de máster de veintiún años en el MIT, mostró que esa álgebra servía para analizar y simplificar circuitos de relés. La tesis no inventó por sí sola la electrónica digital, pero convirtió una abstracción del siglo XIX en una herramienta central para diseñarla.

En 1837, Charles Babbage describió una máquina analítica programable que nunca llegó a completar. Ada Lovelace amplió en 1843 una traducción sobre la máquina con notas propias, entre ellas un procedimiento para calcular números de Bernoulli. Suele describirse como el primer algoritmo publicado para una máquina de propósito general, aunque la prioridad y el alcance de su autoría siguen discutiéndose.

En 1947, el equipo que operaba el Mark II en Harvard encontró una polilla atascada en un relé y la pegó en el cuaderno de bitácora con la nota *first actual case of bug being found*. Grace Hopper ayudó a convertir el episodio en una imagen perdurable del *debugging*. La palabra *bug*, sin embargo, ya se utilizaba en ingeniería antes de aquel día.

En 1950, Alan Turing —figura crucial del criptoanálisis británico durante la guerra— publicó *Computing Machinery and Intelligence* y reformuló la pregunta de si una máquina podía pensar como un juego de imitación observable. Murió cuatro años después, a los cuarenta y un años, tras haber sido procesado por su homosexualidad. La investigación concluyó suicidio por cianuro; la asociación exacta con la manzana hallada junto a él no quedó probada. La pregunta que dejó abierta sigue abierta.

En 1968, Doug Engelbart subió al escenario del Convention Center de San Francisco y, durante noventa minutos, demostró el ratón, el hipertexto, la videoconferencia y la edición colaborativa. La presentación fue el resultado de meses de preparación, ensayos y coordinación técnica con su equipo en Menlo Park. Más tarde se la llamó *La Madre de Todas las Demos*: no inventó de golpe la informática personal, pero hizo visible una forma integrada de trabajar con ordenadores que tardaría años en difundirse.

En 1986, David Rumelhart, Geoffrey Hinton y Ronald Williams publicaron en *Nature* una demostración influyente del aprendizaje de representaciones mediante propagación del error hacia atrás. El método tenía antecedentes y tampoco quedó congelado hasta 2012, pero su escala práctica estuvo limitada durante años por datos, cómputo y técnicas de entrenamiento. En 2024, Hinton recibió el Nobel de Física junto a John Hopfield por descubrimientos e invenciones fundamentales que permiten el aprendizaje automático con redes neuronales; la cita oficial no atribuye el premio específicamente a backpropagation.

En 2014, según el relato repetido por sus protagonistas, una conversación entre Ian Goodfellow y varios colegas en un bar de Montreal desembocó esa misma noche en un primer experimento. Las *Generative Adversarial Networks* (GAN) transformaron el modelado generativo y fueron importantes en la primera ola de síntesis de imagen y *deepfakes*. No explican por sí solas el panorama actual, en el que también dominan modelos de difusión y otras familias.

En 2017, ocho investigadores de Google publicaron *Attention Is All You Need*. Describían el Transformer, una arquitectura de procesamiento de secuencias evaluada en traducción automática. Sus descendientes sostienen muchas familias de grandes modelos de lenguaje, aunque no todas las arquitecturas actuales son idénticas ni su historia termina en aquel artículo.

Ninguno de ellos sabía dónde estaba contribuyendo.

---

Cuando uno empieza a tirar del hilo, descubre que el patrón se repite. Ninguna persona inventó por sí sola la inteligencia artificial contemporánea: se construyó mediante proyectos deliberados, transferencias entre disciplinas y consecuencias que sus autores no siempre anticiparon.

Y no fue obra de unos pocos genios visionarios, como suele contarse. Fue el trabajo acumulado de centenares de personas, equipos e instituciones separados por siglos, océanos, idiomas y disciplinas. No siempre se ignoraban ni trabajaban aislados: también formaron escuelas, laboratorios, estándares y comunidades. Cada generación recibió problemas, herramientas y límites de la anterior y dejó otros para la siguiente.

Cuando uno mira hacia atrás y ve el conjunto, lo que aparece no es una historia de héroes. Es una conversación. Una conversación de la especie sostenida durante casi cuatro siglos, entre personas que en su mayoría jamás se conocieron.

Leibniz estudia máquinas de cálculo después de Pascal y desarrolla, además, una notación binaria. La lógica de Boole encuentra una aplicación nueva en la tesis de Shannon. El modelo de McCulloch y Pitts entra en la genealogía que incluye al perceptrón de Rosenblatt, las redes multicapa entrenadas por propagación del error y, mucho después, ImageNet. No son entregas directas ni una única cadena causal: son ideas que cambian de significado al atravesar nuevos problemas, equipos, datos y máquinas.

Cada eslabón del hilo recibió algo de los anteriores que no había pedido, lo trabajó por motivos propios, y lo dejó —enriquecido o transformado— para que alguien aún no nacido lo recogiera. Y ese alguien, casi siempre, lo recogió porque estaba buscando otra cosa distinta.

---

Este libro intenta tirar de ese hilo.

Lo que vas a leer no es un manual técnico de inteligencia artificial. Hay conceptos, pero sobre todo hay personas, equipos e instituciones a lo largo de casi cuatro siglos. Algunas fueron reconocidas en vida; otras no vieron las aplicaciones posteriores de su trabajo. Ninguna podía conocer la cadena completa de consecuencias.

Y, sin embargo, juntas —separadas por siglos, océanos y disciplinas, persiguiendo preguntas propias— terminaron tejiendo parte de la infraestructura intelectual y material de la inteligencia artificial actual.

Esa es la historia que tienes en las manos. La cuento después de reconstruirla pieza por pieza en un grafo abierto: 239 hitos documentados, 380 relaciones tipificadas y 241 referencias en la revisión de julio de 2026. No todas las conexiones tienen la misma fuerza; hacer visible esa diferencia forma parte del método.

Importa porque, si entendemos cómo se construyó esta tecnología, podemos dejar de verla como un objeto venido de fuera. Es trabajo humano acumulado y entrelazado, convertido en sistemas que también reflejan nuestras decisiones, datos y conflictos.

Importa porque los grandes avances rara vez son lineales o atribuibles a una sola persona. Acumulan investigación dirigida, cooperación, competencia y hallazgos inesperados. Entenderlo cambia cómo enseñamos la ciencia, cómo financiamos preguntas inciertas y cómo distribuimos el reconocimiento.

Y, sobre todo, importa porque ahora mismo —por primera vez en estos cuatro siglos— sabemos que estamos teniendo esa conversación. Hasta este momento, el hilo se tejía a oscuras: cada generación añadía su hebra sin entender el patrón completo. Hoy podemos verlo. Tenemos las herramientas, los datos, la perspectiva temporal. Sabemos que somos parte de algo que llevamos mucho tiempo haciendo juntos.

Reconocerlo —decidir mirarlo de frente— puede cambiar lo que viene.

---

Walter Pitts y Warren McCulloch murieron en 1969. Su trabajo conjunto siguió circulando y siendo reinterpretado. La escena que podemos documentar no necesita una cocina reconstruida ni un diálogo imaginado: está en las páginas del artículo, donde una neurona biológica se convierte, con todas las cautelas de una abstracción, en una unidad de cálculo.

Esto es lo que viene a contarte este libro: cómo aquella colaboración, y muchas otras, repartidas entre centenares de personas, equipos e instituciones a lo largo de casi cuatro siglos, contribuyeron a escribir el capítulo actual de la inteligencia artificial.

Tira del hilo conmigo.

---

*Carlos Ortet*
*Sitges, revisión de julio de 2026*
