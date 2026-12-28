# Cambios

## 0.4.0 — diciembre 2026

- **Convertir documento.** Un botón nuevo en Inicio convierte PDF, Word (.docx), OpenDocument (.odt), RTF, HTML, Markdown y texto en un guion. También acepta texto pegado; reemplaza a "Pegar desde Docs o Word".
  - Reconoce borradores de teatro: `NOMBRE: texto`, acotaciones entre paréntesis y acotaciones en mayúsculas pegadas al diálogo.
  - La vista previa marca lo que conviene revisar y avisa si un personaje está escrito de dos formas.
  - Los actores del reparto pasan a las fichas de personajes.
- Los PDF sin formato de guion ya no se importan desordenados: se rearman los párrafos y se abre la vista previa.
- La importación de PDF funciona en navegadores y sistemas más viejos.

## 0.3.2 — noviembre 2026
- Paquete para la Microsoft Store con la identidad de LZoperator.

## 0.3.1 — noviembre 2026
- La app pasa a llamarse **ScriptlZ**.
- La sincronización con Dropbox y Google Drive queda activada.

## 0.3.0 — noviembre 2026

### Nueve funciones nuevas
- **Puntos de partida.** Al crear un guion podés empezar con una estructura armada y notas: cortometraje, largo en tres actos, piloto de serie, sitcom, teatro, documental, radio/podcast o cómic.
- **Pegar desde Google Docs o Word.** Pegás el guion y ScriptlZ reconoce escenas, personajes, diálogos, acotaciones y transiciones, aunque el texto no tenga formato. Antes de importar ves una vista previa y podés corregir el tipo de cada párrafo. Lo mismo al abrir un .docx o .txt.
- **Sincronización con Dropbox y Google Drive.** Tus guiones quedan en tu propia nube y te siguen a todos tus dispositivos. Si editaste el mismo guion en dos lugares, se guardan las dos versiones.
- **Corrector ortográfico.** Funciona sin conexión, con diccionarios rioplatense (voseo), latinoamericano, de España, inglés, portugués, francés e italiano. No marca los nombres de tus personajes ni tus locaciones. Clic derecho para ver sugerencias, agregar o ignorar.
- **Comparar versiones lado a lado.** Dos borradores alineados párrafo por párrafo, con los cambios resaltados palabra por palabra, mapa de cambios y navegación con el teclado. Se exporta a HTML.
- **Lectura con voces.** Cada personaje tiene su voz, tono y velocidad. Y podés grabar a los actores línea por línea: la lectura usa su voz real.
- **Compartir como página.** Un enlace con la presentación del guion (logline, sinopsis, personajes) y el guion para leer. El guion viaja dentro del enlace: no se sube nada. También se descarga como página .html.
- **Formatos de concursos.** INCAA, Premio SGAE, Nicholl y BlueCat: revisa páginas, anonimato, numeración de escenas, idioma y logline, corrige lo que puede y exporta el PDF listo para enviar.
- **Más idiomas.** La interfaz ahora está en español, inglés, portugués, francés e italiano.

## 0.2.1 — noviembre 2026

### Teléfonos y tabletas
- En el teléfono el guion se acomoda al ancho de la pantalla, con letra legible.
- Barra de elementos sobre el teclado (escena, acción, personaje, diálogo…), para escribir sin la tecla Tab.
- Navegación inferior con las secciones principales y un botón "Más" con el resto.
- Los paneles y diálogos se abren como hojas desde abajo.
- En la tableta la página entera entra en la pantalla y los paneles flotan sobre ella.
- Botones más grandes en pantallas táctiles.
- La versión web se instala como app desde Chrome o Safari y funciona sin conexión, desde cualquier carpeta del sitio.

### Windows
- Paquete MSIX listo para publicar en la Microsoft Store. Al instalarse desde la Store no aparece el aviso de seguridad de Windows.

### Otros
- El aviso de nuevas versiones consulta las publicaciones públicas de ScriptlZ (solo en la versión de escritorio).

## 0.2.0 — noviembre 2026

### Ocho funciones nuevas
- **Revisor de guion.** Revisa el guion mientras escribís y marca:
  - Personajes escritos de dos formas (MARÍA / MARIA).
  - Locaciones duplicadas.
  - Nombres de personaje sin diálogo y diálogos sin personaje.
  - Encabezados sin INT./EXT. o sin DÍA/NOCHE.
  - Personajes que hablan antes de ser presentados.
  - Bloques demasiado largos.
  - Comentarios y sugerencias pendientes.
  
  Muchos problemas se corrigen con un clic o todos juntos. Atajo: Ctrl+Shift+K.
- **Modo sugerencias.** Funciona como el control de cambios: lo que escribís queda subrayado en verde y lo que borrás queda tachado en rojo, con autor y hora. Se aceptan o rechazan de a una o todas juntas. Los PDF y el enlace de lectura muestran siempre la versión oficial. Funciona también en colaboración en vivo. Atajo: Ctrl+Shift+E.
- **Diálogos alternativos.** Guarda varias versiones de una línea y pasa de una a otra con Ctrl+Alt+← / →. Solo se exporta la que está en la página. Las líneas con versiones llevan una marca de bronce en el margen.
- **Espacio para series.**
  - Los episodios de una misma serie se agrupan en un estante en Inicio.
  - Vista de la serie con:
    - Los episodios por temporada.
    - Un cuadro de qué personajes y locaciones aparecen en cada episodio.
    - La biblia de la serie (logline, premisa, tono, mundo, arcos y fichas de personajes).
  - Botón "Nuevo episodio" con el formato del anterior.
- **Sides para actores.** Genera las páginas de una jornada de rodaje (o de las escenas que elijas) con todo lo que no se filma tachado. Se abre desde cada jornada en Producción o desde la paleta de comandos.
- **Copias por destinatario.** Genera un PDF por persona, con su nombre en la marca de agua y al pie de cada página, todos en un .zip.
- **Guion bilingüe.**
  - El original y la traducción, párrafo por párrafo.
  - Muestra el avance de la traducción.
  - Detecta las traducciones que quedaron viejas cuando cambia el original.
  - Filtros: pendientes y desactualizadas.
  - Traducción con IA por escena (opcional).
  - Exporta la versión traducida en cualquier formato o un documento bilingüe a dos columnas.
- **Tablero de investigación.**
  - Imágenes (se pegan con Ctrl+V o se arrastran), enlaces y notas.
  - Se vinculan a escenas, personajes y locaciones.
  - Mientras escribís, el panel "Referencias" muestra las de la escena en la que estás.

### Instalador con identidad propia
- Ícono nuevo: una página de guion encuadernada con broches de bronce y "SZ" subrayado en lápiz azul. Reemplaza al cuadrado violeta.
- Instalador de Windows con imágenes propias de ScriptlZ y selector de idioma (español, inglés, portugués).

## 0.1.1 — noviembre 2026

### Diseño nuevo
- Identidad visual propia basada en el oficio: portadas encuadernadas con broches de bronce, páginas de revisión de colores de la industria y el "lápiz azul" del editor.
- Courier Prime, la tipografía diseñada para guiones, en el editor y en el PDF. Tiene las mismas medidas que Courier, así que la paginación no cambia.
- Hanken Grotesk para la interfaz.
- Cada sección lleva el color de su página de revisión.
- Temas nuevos: Estudio (claro), Sala de proyección (oscuro), Archivo (sepia) y Medianoche.
- Animaciones:
  - Al abrir un guion, la portada se transforma en la página del editor.
  - El menú lateral se desliza entre secciones.
  - Las tarjetas se reparten como un mazo.
  - Las líneas de tiempo y el arco del personaje se dibujan.
  - Las estadísticas cuentan hasta su valor.
  - El recorrido guiado es un mazo de páginas de revisión.
- Se respeta "reducir movimiento" del sistema.
- Logo e íconos nuevos.

### Importación probada con archivos reales
- Fade In:
  - Acotaciones con paréntesis.
  - Mayúsculas de estilo.
  - Texto centrado.
  - Sin párrafos vacíos.
  - Coincide exactamente con Final Draft en 6 guiones de prueba.
- Celtx: portada y mayúsculas.
- Highland: paquetes TextBundle.
- Fountain: salto de página pegado al diálogo.
- Final Draft: párrafo vacío final.


## 0.1.0 — noviembre 2026

Reescritura completa sobre una base nueva. Los proyectos `.scriptz` de la 0.0.x se abren y se migran solos.

### Editor
- Motor de edición propio: el modelo del guion es la fuente de verdad. Pegar, deshacer y la escritura con IME son estables, y escribir cuesta unos 8 ms por tecla en un guion de 217 páginas.
- Paginación en vivo idéntica al PDF: (MÁS)/(CONT.), escenas que no se cortan mal, actos en página nueva y CONT. automático.
- 21 tipos de elemento.
- Tab/Enter configurables y autocompletado inteligente.
- Macros, diálogo dual, marcadores, resaltador de colores y comentarios con respuestas y @menciones.
- Buscar y reemplazar avanzado.
- Zoom, modo foco, máquina de escribir, pantalla completa y dictado.

### Formatos
- Plantillas: largometraje, serie, multicámara, teatro, audio, cómic y AV a dos columnas.
- Convenciones de inglés, español latinoamericano, español de España y portugués de Brasil.
- Editor de estilos por elemento.
- Encabezados y pies con variables, portada, carta/A4 y marca de agua.

### Revisiones
- Revisiones de color con asteriscos en el margen. La primera revisión es azul, como en la industria.
- Numeración bloqueada (5A, A1, OMITIDA) y páginas A/B.
- Versiones con nombre, comparador con informe exportable y copias automáticas.

### Intercambio
- Final Draft y Fountain de ida y vuelta, sin pérdidas en las pruebas.
- Word (.docx) con estilos propios o maquetación exacta.
- PDF con escritor propio: fuentes incrustadas, acentos, ñ, griego y cirílico, marca de agua y marcadores. Genera 217 páginas en menos de un segundo.
- Importa PDF, Fade In, Celtx, Highland y WriterDuet.
- Exporta EPUB, HTML, Markdown y texto.

### Historia, estadísticas y preproducción
- Tarjetas, pizarra libre, estructuras con regla de páginas, línea de tiempo, personajes con arco y locaciones.
- Estadísticas completas, metas, racha, calendario y sprints.
- Etiquetado, desglose, plan de rodaje con planificación automática, hojas de llamado y presupuesto.

### Colaboración
- Edición en tiempo real con cursores, roles y enlace de lectura.
- Servidor propio en un único archivo, sin dependencias.
- Resolución de conflictos verificada con 15.000 casos aleatorios y una simulación de tres clientes con red desordenada.
- Sincronización con carpetas de Drive/Dropbox/OneDrive.

### Plataformas e interfaz
- Windows, macOS y Linux (instaladores vía CI), web y PWA sin conexión.
- Español, inglés y portugués, cuatro temas, paleta de comandos, atajos editables, recorrido guiado y aviso de actualizaciones.

### IA opcional
- Apagada por defecto. Usa tu clave o un modelo local.
