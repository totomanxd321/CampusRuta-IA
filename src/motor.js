'use strict';
// El navegador y la consola ejecutan el mismo motor sin dependencias externas.
const Campus = (() => {
  class ListaEnlazada {
    constructor() { this.primero = this.ultimo = null; this.longitud = 0; }
    insertar(dato) {
      const nodo = { dato, siguiente: null };
      if (this.ultimo) this.ultimo.siguiente = nodo;
      else this.primero = nodo;
      this.ultimo = nodo;
      this.longitud++;
    }
    buscar(id) {
      for (let n = this.primero; n; n = n.siguiente)
        if (n.dato.id === id) return n.dato;
      return null;
    }
    eliminar(id) {
      let previo = null;
      for (let n = this.primero; n; n = n.siguiente) {
        if (n.dato.id === id) {
          if (previo) previo.siguiente = n.siguiente;
          else this.primero = n.siguiente;
          if (n === this.ultimo) this.ultimo = previo;
          this.longitud--;
          return n.dato;
        }
        previo = n;
      }
      return null;
    }
    recorrer() {
      const datos = [];
      for (let n = this.primero; n; n = n.siguiente) datos.push(n.dato);
      return datos;
    }
  }

  class Cola {
    constructor() { this.lista = new ListaEnlazada(); }
    get longitud() { return this.lista.longitud; }
    encolar(dato) { this.lista.insertar(dato); }
    desencolar() {
      const nodo = this.lista.primero;
      if (!nodo) return null;
      this.lista.primero = nodo.siguiente;
      if (--this.lista.longitud === 0) this.lista.ultimo = null;
      return nodo.dato;
    }
    // Reponer una atención anulada conserva la posición original del turno.
    reponer(dato) {
      const nodo = { dato, siguiente: this.lista.primero };
      this.lista.primero = nodo;
      if (!this.lista.ultimo) this.lista.ultimo = nodo;
      this.lista.longitud++;
    }
    recorrer() { return this.lista.recorrer(); }
  }
  class Pila {
    constructor() { this.datos = []; }
    apilar(dato) { this.datos.push(dato); }
    desapilar() { return this.datos.pop() ?? null; }
    cima() { return this.datos.at(-1) ?? null; }
  }

  function sumaRecursiva(fila, i = 0) {
    if (i === fila.length) return 0;
    return fila[i] + sumaRecursiva(fila, i + 1);
  }
  function mergeSort(datos, comparar) {
    if (datos.length <= 1) return datos.slice();
    const mitad = Math.floor(datos.length / 2);
    const a = mergeSort(datos.slice(0, mitad), comparar);
    const b = mergeSort(datos.slice(mitad), comparar);
    const salida = [];
    let i = 0, j = 0;
    // Tomar primero la izquierda en los empates conserva el orden original.
    while (i < a.length && j < b.length)
      salida.push(comparar(a[i], b[j]) <= 0 ? a[i++] : b[j++]);
    return salida.concat(a.slice(i), b.slice(j));
  }

  class Grafo {
    constructor(lugares, caminos) {
      this.vecinos = new Map(lugares.map(x => [x, new Map()]));
      for (const [a, b, minutos] of caminos) {
        if (!this.vecinos.has(a) || !this.vecinos.has(b) || a === b ||
            !Number.isFinite(minutos) || minutos <= 0) throw Error('Tramo inválido');
        this.vecinos.get(a).set(b, minutos);
        this.vecinos.get(b).set(a, minutos);
      }
    }
    ruta(origen, destino, criterio = 'bfs') {
      if (!this.vecinos.has(origen) || !this.vecinos.has(destino)) throw Error('Lugar desconocido');
      if (!['bfs', 'minutos'].includes(criterio)) throw Error('Criterio inválido');
      const anterior = new Map([[origen, null]]);
      const orden = [];
      if (criterio === 'bfs') {
        const cola = new Cola();
        cola.encolar(origen);
        while (cola.longitud) {
          const actual = cola.desencolar();
          orden.push(actual);
          if (actual === destino) break;
          for (const v of this.vecinos.get(actual).keys()) {
            if (anterior.has(v)) continue;
            anterior.set(v, actual);
            cola.encolar(v);
          }
        }
      } else {
        // Dijkstra con selección lineal. Todos los tiempos son positivos.
        const pendientes = new Set(this.vecinos.keys());
        const distancia = new Map([[origen, 0]]);
        while (pendientes.size) {
          let actual, menor = Infinity;
          for (const v of pendientes) {
            if (distancia.get(v) < menor) { actual = v; menor = distancia.get(v); }
          }
          if (actual === undefined) break;
          pendientes.delete(actual);
          orden.push(actual);
          if (actual === destino) break;
          for (const [v, peso] of this.vecinos.get(actual)) {
            if (menor + peso < (distancia.get(v) ?? Infinity)) {
              distancia.set(v, menor + peso);
              anterior.set(v, actual);
            }
          }
        }
      }
      if (!anterior.has(destino)) return null;
      const camino = [];
      for (let v = destino; v !== null; v = anterior.get(v)) camino.push(v);
      camino.reverse();
      let minutos = 0;
      for (let i = 1; i < camino.length; i++)
        minutos += this.vecinos.get(camino[i - 1]).get(camino[i]);
      return { camino, minutos, tramos: camino.length - 1, orden };
    }
  }

  const lugares = ['Entrada','Biblioteca','Plaza','Rectorado','Tutorías','Laboratorio','Tópico'];
  const caminos = [
    ['Entrada','Rectorado',5], ['Entrada','Plaza',2], ['Entrada','Biblioteca',4],
    ['Rectorado','Tópico',3], ['Plaza','Laboratorio',2], ['Laboratorio','Tópico',2],
    ['Biblioteca','Tutorías',3], ['Plaza','Tutorías',4], ['Plaza','Rectorado',2],
    ['Biblioteca','Plaza',2], ['Tutorías','Laboratorio',3]
  ];
  const turnos = ['Mañana','Tarde','Noche'];
  const tipos = ['Académica','Administrativa','Salud'];
  const niveles = ['Regular','Alto'];
  const base = [[12,4,3],[8,15,5],[3,6,10]];
  const mapa = new Grafo(lugares, caminos);
  const ejemplo = { origen:'Entrada', tipo:'Salud', nivel:'Regular', turno:'Mañana', criterio:'bfs' };

  // Cada hoja indica destino, servicio y una justificación visible.
  function recomendar(tipo, nivel) {
    if (!tipos.includes(tipo) || !niveles.includes(nivel)) throw Error('Solicitud inválida');
    if (tipo === 'Salud')
      return { destino:'Tópico', servicio:'Orientación en el tópico', razon:'El tópico recibe las consultas de salud del campus.' };
    if (tipo === 'Administrativa')
      return { destino:'Rectorado', servicio:nivel === 'Alto' ? 'Revisión de expediente' : 'Mesa de partes',
        razon:'El rectorado gestiona los trámites. El nivel define la ventanilla.' };
    if (nivel === 'Alto')
      return { destino:'Tutorías', servicio:'Tutoría especializada', razon:'La consulta académica requiere apoyo de un tutor.' };
    return { destino:'Biblioteca', servicio:'Consulta bibliográfica', razon:'La consulta regular se resuelve con recursos de biblioteca.' };
  }
  function planificar({origen,tipo,nivel,turno,criterio}) {
    if (!turnos.includes(turno) || !['bfs','minutos'].includes(criterio)) throw Error('Turno o criterio inválido');
    const decision = recomendar(tipo,nivel);
    const bfs = mapa.ruta(origen, decision.destino, 'bfs');
    const minutos = mapa.ruta(origen, decision.destino, 'minutos');
    if (!bfs || !minutos) throw Error('No hay ruta disponible');
    return { origen, tipo, nivel, turno, criterio, ...decision, bfs, minutos, ruta: criterio === 'bfs' ? bfs : minutos };
  }
  class Sistema {
    constructor() {
      this.flujo = base.map(fila => fila.slice());
      this.cola = new Cola();
      this.atendidas = new ListaEnlazada();
      this.acciones = new Pila();
      this.siguiente = 1;
    }
    registrar(datos) {
      const plan = planificar(datos);
      const ficha = { id:this.siguiente++, ...plan };
      this.cola.encolar(ficha);
      return ficha;
    }
    ajustar(ficha, delta) {
      this.flujo[turnos.indexOf(ficha.turno)][tipos.indexOf(ficha.tipo)] += delta;
    }
    atender() {
      const ficha = this.cola.desencolar();
      if (!ficha) return null;
      this.atendidas.insertar(ficha);
      this.acciones.apilar(ficha);
      this.ajustar(ficha, 1);
      return ficha;
    }
    deshacer() {
      const ficha = this.acciones.desapilar();
      if (!ficha) return null;
      this.atendidas.eliminar(ficha.id);
      this.cola.reponer(ficha);
      this.ajustar(ficha, -1);
      return ficha;
    }
    resumen() {
      const filas = this.flujo.map((fila,i) => ({turno:turnos[i],total:sumaRecursiva(fila)}));
      return { total:sumaRecursiva(filas.map(f => f.total)), filas,
        ranking:mergeSort(filas, (a,b) => b.total - a.total) };
    }
  }
  return {ListaEnlazada,Cola,Pila,Grafo,Sistema,mergeSort,sumaRecursiva,planificar,recomendar,
    lugares,caminos,turnos,tipos,niveles,ejemplo,mapa};
})();
if (typeof module !== 'undefined') module.exports = Campus;
