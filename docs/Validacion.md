# Validación funcional

Cada caso empieza con una recarga de la página. Los minutos del mapa son estimaciones simuladas.

| Caso | Operación | Resultado esperado |
|---|---|---|
| 1 | Entrada, Salud, Menos tramos | Entrada → Rectorado → Tópico. Dos tramos, ocho minutos. |
| 2 | Entrada, Salud, Menos minutos | Entrada → Plaza → Laboratorio → Tópico. Tres tramos, seis minutos. |
| 3 | Origen Tópico y consulta Salud | Un solo lugar en la ruta, cero tramos y cero minutos. |
| 4 | Académica, Regular. Cambiar a Alto | El destino cambia de Biblioteca a Tutorías. |
| 5 | Administrativa, Regular. Cambiar a Alto | El destino sigue siendo Rectorado. El servicio cambia de Mesa de partes a Revisión de expediente. |
| 6 | Registrar sin atender | Hay una ficha pendiente y el total se mantiene en 66. |
| 7 | Registrar Salud por la mañana y Académica por la tarde. Atender dos veces | Quedan dos fichas en el historial. El total es 68. |
| 8 | Continuar el caso 7. Deshacer, buscar 2 y después 1 | La ficha 2 está en espera. Solo la 1 aparece en el historial. El total es 67. |
| 9 | Continuar el caso 8. Deshacer otra vez | Se recuperan las fichas 1 y 2 en ese orden. Total de 66 y botón de reversión desactivado. |
| 10 | Abrir Atención y flujo con una sesión nueva | Tarde tiene 28. Mañana y Noche empatan con 19. La mezcla estable conserva el orden de ambas. |

## Comprobación independiente

El caso de los 49 pares calcula dos matrices de distancias con Floyd-Warshall. Una usa peso 1 por arista para comprobar BFS. La otra usa los minutos reales del modelo para comprobar Dijkstra. El algoritmo de referencia permite pasar por cada vértice intermedio k y sustituye la distancia de i a j si el trayecto por k es menor. Se verifican ambos extremos de la ruta además del costo.

El caso de 500 operaciones utiliza una secuencia determinista con semilla 23. Un modelo simple de dos arreglos reproduce las altas, atenciones y reversiones. Tras cada operación se comparan los identificadores en orden y el total de la matriz. La implementación evaluada usa una cola enlazada y una pila.

## Manejo de errores

Los catálogos de la interfaz restringen las opciones. El motor rechaza valores desconocidos y tiempos no positivos. Un destino aislado devuelve un resultado nulo en el grafo. La planificación impide registrar una ruta inexistente. El conjunto de pruebas cubre estas condiciones aunque el mapa inicial esté completamente conectado.

## Interpretación

La diferencia de dos minutos entre los casos 1 y 2 corresponde al mapa simulado. El tiempo que tarda el procesador en ejecutar una prueba es independiente del tiempo que representa el recorrido a pie.
