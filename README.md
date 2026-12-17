# CampusRuta IA

**ISIL · Evaluación Integral Final**  
Algoritmo y Estructura de Datos Basados en Inteligencia Artificial

| Ficha académica | Datos |
|---|---|
| Estudiante | Anthony Fernando Alcantara Valencia |
| Correo institucional | 70263264@mail.isil.pe |
| Docente | Wilder Julio Espinoza Bravo |
| Video de sustentación en YouTube | [Ver sustentación de CampusRuta IA](https://youtu.be/4ITCKddERAw) |

**[Informe final y solicitud de evaluación individual](docs/Informe-tecnico.pdf)** · [Descargar la demo sin instalación](https://github.com/totomanxd321/CampusRuta-IA/raw/refs/heads/main/CampusRuta-IA-Demo.html) · [Descargar el proyecto completo](https://github.com/totomanxd321/CampusRuta-IA/archive/refs/heads/main.zip)

La primera página del informe explica al docente las circunstancias de mi participación individual en las prácticas y en la evaluación final.

## El problema

Un estudiante sabe qué necesita, pero desconoce qué oficina lo atiende y cómo llegar. CampusRuta IA recibe el punto de partida, la consulta, su complejidad cuando corresponde, el turno y la preferencia de recorrido. El sistema justifica el servicio elegido, calcula dos caminos, registra la solicitud y actualiza las estadísticas al atenderla.

El caso usa **7 lugares, 11 conexiones bidireccionales y 66 atenciones iniciales simuladas**. Cada tramo tiene un tiempo positivo. El prototipo se ejecuta en una sola sesión. Al recargar se restablecen los datos iniciales.

![Ruta de dos tramos hacia el tópico](evidencias/01-bfs.png)

## Ejecución

**Interfaz.** Descargar y extraer el proyecto completo. Abrir [index.html](index.html) en un navegador moderno. No se requiere servidor, conexión a Internet ni instalación de bibliotecas.

Para probar únicamente el simulador, también se puede guardar el archivo [CampusRuta-IA-Demo.html](CampusRuta-IA-Demo.html) y abrirlo con doble clic. Esta copia integra el motor, la interfaz y los estilos en un solo archivo.

**Consola y pruebas.** Desde la raíz del proyecto, usar Node.js 18.17 o superior. La versión comprobada es 24.22.3.

```sh
node app.js
node --test tests/motor.test.js
```

La página y la consola importan el mismo [motor](src/motor.js). La consola reproduce el caso de dos fichas sin intervención. Las pruebas usan el módulo nativo `node:test`.

## Caso reproducible

1. En el planificador, mantener **Entrada**, **Salud** y **Mañana**. El árbol dirige la consulta al Tópico.
2. Comparar **Menos tramos** y **Menos minutos**. BFS pasa por Rectorado y tarda 8 minutos. Dijkstra pasa por Plaza y Laboratorio y tarda 6 minutos. [Ver el segundo recorrido](evidencias/02-dijkstra.png).
3. Volver a **Menos tramos** y registrar la primera ficha. En **Nueva solicitud**, elegir **Académica**, nivel **Alto**, **Tarde** y **Menos minutos**. Registrar. La segunda ficha recomienda Tutoría especializada.
4. Pulsar **Atender siguiente** dos veces. El total sube de 66 a 68. Buscar el número 2 en el historial.
5. Pulsar **Deshacer última**. La ficha 2 vuelve al frente de la cola. La ficha 1 permanece atendida. El total queda en 67 y los turnos se ordenan por demanda.

![Resultado de anular la segunda atención](evidencias/03-gestion.png)

## Decisiones técnicas

| Actividad | Implementación y motivo | Costo temporal |
|---|---|---|
| 1. Modelo | `planificar` valida la consulta, determina el destino y calcula ambas rutas antes de registrar. | O(V² + E) para comparar ambos caminos |
| 2. Vector | `lugares` permite llenar el selector en orden y generar los vértices de un catálogo fijo. | O(V) al recorrerlo |
| 2. Matriz | `flujo` cruza turnos con categorías. Cada atención modifica la celda asociada. | O(1) para una celda con los catálogos fijos, O(t × c) para sumar todas |
| 3. Lista enlazada | `ListaEnlazada` mantiene el historial sin preasignar un límite. Tiene referencias al primero y al último. | O(1) al insertar al final, O(n) al buscar, recorrer o eliminar |
| 4. Cola | `Cola` atiende por llegada y mantiene la frontera de BFS. Se mueve la referencia inicial al retirar. | O(1) al encolar, desencolar o reponer |
| 4. Pila | `Pila` registra las atenciones que pueden anularse, desde la más reciente. | O(1) amortizado por operación. Deshacer completo cuesta O(n) por el historial |
| 5. Recursividad | `sumaRecursiva` devuelve 0 al llegar al final. Antes de ese punto suma el valor actual y la llamada con el índice siguiente. | O(c) por fila |
| 5. Ordenamiento | `mergeSort` divide hasta obtener cero o un elemento. Mezcla con dos índices y elige la izquierda ante un empate. | O(t log t), memoria auxiliar O(t) |
| 6. Grafo | `Grafo.ruta` usa listas de adyacencia, implementadas con mapas de vecinos. BFS minimiza los tramos y Dijkstra minimiza la suma de minutos. | O(V + E) y O(V² + E) con selección lineal |
| 7. Decisión | `recomendar` aplica reglas explícitas de IA simbólica mediante cinco hojas. La clasificación responde al tipo y al nivel de la consulta. | O(1) con reglas fijas |
| 8. Integración | `Sistema` conserva la misma ficha desde el registro hasta la atención o reversión. La interfaz expone rutas, historial y totales. | El redibujado recorre las fichas visibles y ordena los turnos |

V representa los lugares, E las conexiones, t los turnos, c las categorías y n las atenciones del historial. Los mapas y conjuntos se analizan con acceso promedio constante.

## Evidencias verificables

- [Informe técnico](docs/Informe-tecnico.pdf) y [salida de consola](evidencias/ejecucion.txt).
- [Código de las 18 pruebas](tests/motor.test.js) y [resultado de la ejecución](evidencias/pruebas.txt).
- [Verificación de la interfaz](evidencias/interfaz.txt) en anchos de 390, 810 y 1360 píxeles.
- [Casos para reproducir los resultados](docs/Validacion.md).

Las pruebas comparan las rutas con Floyd-Warshall para los 49 pares de lugares y ambos criterios. También reproducen 500 operaciones contra un modelo de referencia. Se verifica que el total coincida siempre con 66 más el número de fichas del historial.

## Alcance

El sistema orienta y simula la atención de consultas. El turno identifica la franja estadística. La cola es única y respeta el orden de registro. La rama de salud indica la ubicación de un servicio. Las reglas y los tiempos deben validarse antes de usar el sistema en un campus real.
