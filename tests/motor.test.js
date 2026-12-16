'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {ListaEnlazada, Cola, Pila, Grafo, Sistema, mergeSort, sumaRecursiva,
  planificar, recomendar, lugares, caminos, ejemplo, mapa} = require('../app');
const ids = estructura => estructura.recorrer().map(x=>x.id);
test('Lista simple · inserción, búsqueda y recorrido', () => {
  const l = new ListaEnlazada();
  for (const id of [2,8,5]) l.insertar({id});
  assert.deepEqual(ids(l),[2,8,5]);
  assert.equal(l.buscar(8).id,8);
  assert.equal(l.buscar(0),null);
});
test('Lista · eliminar cabeza, centro, cola y reinsertar', () => {
  const l = new ListaEnlazada();
  for (const id of [1,2,3,4]) l.insertar({id});
  for (const id of [2,1,4,3]) assert.equal(l.eliminar(id).id,id);
  assert.equal(l.ultimo,null);
  assert.equal(l.eliminar(3),null);
  l.insertar({id:5});
  assert.deepEqual(ids(l),[5]);
  assert.equal(l.longitud,1);
});
test('Cola FIFO · conserva el orden y permite reponer al inicio', () => {
  const q = new Cola();
  assert.equal(q.desencolar(),null);
  q.encolar(2); q.encolar(3); q.reponer(1);
  assert.deepEqual([q.desencolar(),q.desencolar(),q.desencolar()],[1,2,3]);
  assert.equal(q.longitud,0);
  q.reponer(7); q.encolar(8);
  assert.deepEqual(q.recorrer(),[7,8]);
});
test('Pila LIFO · cima sin extracción y orden inverso', () => {
  const p = new Pila();
  p.apilar(1); p.apilar(2);
  assert.equal(p.cima(),2);
  assert.deepEqual([p.desapilar(),p.desapilar(),p.desapilar()],[2,1,null]);
});
test('Suma recursiva · caso vacío y fila', () => {
  assert.equal(sumaRecursiva([]),0);
  assert.equal(sumaRecursiva([8,15,5]),28);
});
test('Merge sort · empate estable y vector original intacto', () => {
  const a = [{id:1,n:3},{id:2,n:4},{id:3,n:3}];
  const cmp = (x,y)=>y.n-x.n;
  assert.deepEqual(mergeSort(a,cmp).map(x=>x.id),[2,1,3]);
  assert.equal(a[0].id,1);
  assert.deepEqual(mergeSort([],cmp),[]);
});
test('Matriz · totales iniciales y clasificación de turnos', () => {
  const r = new Sistema().resumen();
  assert.equal(r.total,66);
  assert.deepEqual(r.filas.map(x=>x.total),[19,28,19]);
  assert.deepEqual(r.ranking.map(x=>x.turno),['Tarde','Mañana','Noche']);
});
test('BFS · ruta mínima en dos tramos y predecesores', () => {
  const r = planificar(ejemplo).bfs;
  assert.deepEqual(r.camino,['Entrada','Rectorado','Tópico']);
  assert.equal(r.minutos,8);
  assert.deepEqual(r.orden,['Entrada','Rectorado','Plaza','Biblioteca','Tópico']);
});
test('Dijkstra · tres tramos de dos minutos', () => {
  const r = planificar({...ejemplo,criterio:'minutos'}).ruta;
  assert.deepEqual(r.camino,['Entrada','Plaza','Laboratorio','Tópico']);
  assert.equal(r.minutos,6);
});
test('Ruta · origen igual al destino y nodo aislado', () => {
  const g = new Grafo(['a','b'],[]);
  for (const c of ['bfs','minutos']) {
    assert.equal(g.ruta('a','b',c),null);
    assert.deepEqual(g.ruta('b','b',c).camino,['b']);
    assert.equal(g.ruta('b','b',c).minutos,0);
  }
});
test('Grafo · pesos inválidos y lugares desconocidos', () => {
  for (const x of [-1,0,NaN,Infinity]) assert.throws(()=>new Grafo(['a','b'],[['a','b',x]]));
  assert.throws(()=>mapa.ruta('X','Entrada'));
});
test('Validación cruzada · 49 pares frente a Floyd-Warshall con y sin pesos', () => {
  for (const modo of ['bfs','minutos']) {
    const d = lugares.map(a=>lugares.map(b=>a===b?0:Infinity));
    for (const [a,b,w] of caminos) {
      const i=lugares.indexOf(a), j=lugares.indexOf(b);
      d[i][j]=d[j][i]=modo==='bfs'?1:w;
    }
    for (const k of d.keys()) for (const i of d.keys()) for (const j of d.keys())
      d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);
    for (const i of d.keys()) for (const j of d.keys()) {
      const r=mapa.ruta(lugares[i],lugares[j],modo);
      assert.equal(modo==='bfs'?r.tramos:r.minutos,d[i][j]);
      assert.equal(r.camino[0],lugares[i]);
      assert.equal(r.camino.at(-1),lugares[j]);
    }
  }
});
test('Árbol · las cinco hojas producen servicios diferenciados', () => {
  assert.equal(recomendar('Salud','Regular').destino,'Tópico');
  assert.equal(recomendar('Académica','Alto').destino,'Tutorías');
  assert.equal(recomendar('Académica','Regular').destino,'Biblioteca');
  assert.equal(recomendar('Administrativa','Regular').servicio,'Mesa de partes');
  assert.equal(recomendar('Administrativa','Alto').servicio,'Revisión de expediente');
});
test('Datos rechazados · el estado y el correlativo permanecen intactos', () => {
  const s = new Sistema();
  for (const campo of Object.keys(ejemplo)) assert.throws(()=>s.registrar({...ejemplo,[campo]:'Inválido'}));
  assert.equal(s.cola.longitud,0);
  assert.equal(s.registrar(ejemplo).id,1);
  assert.equal(s.resumen().total,66);
});
test('Atender y deshacer en vacío no modifica datos', () => {
  const s = new Sistema();
  assert.equal(s.atender(),null); assert.equal(s.deshacer(),null);
  assert.equal(s.resumen().total,66);
});
test('Integración · dos atenciones y reversión dejan la ficha correcta en espera', () => {
  const s = new Sistema();
  s.registrar(ejemplo); s.registrar({...ejemplo,tipo:'Académica',turno:'Tarde',nivel:'Alto'});
  assert.equal(s.atender().id,1);
  assert.equal(s.atender().destino,'Tutorías');
  assert.equal(s.resumen().total,68);
  assert.equal(s.flujo[1][0],9);
  assert.equal(s.deshacer().id,2);
  assert.deepEqual(ids(s.atendidas),[1]);
  assert.deepEqual(ids(s.cola),[2]);
  assert.deepEqual(s.flujo,[[12,4,4],[8,15,5],[3,6,10]]);
  assert.equal(s.resumen().total,67);
});
test('Deshacer dos veces preserva FIFO, incluso con fichas nuevas', () => {
  const s = new Sistema();
  s.registrar(ejemplo); s.registrar(ejemplo); s.atender(); s.atender();
  s.registrar(ejemplo); s.deshacer(); s.deshacer();
  assert.deepEqual(ids(s.cola),[1,2,3]);
  assert.equal(s.resumen().total,66);
  assert.equal(s.atender().id,1);
  assert.equal(s.resumen().total,67);
});
test('500 operaciones deterministas · conservación de fichas y atenciones', () => {
  const s=new Sistema(), q=[], h=[];
  let semilla=23;
  for (let i=0; i<500; i++) {
    semilla=(semilla*16807)%2147483647;
    switch (semilla%3) {
      case 0: q.push(s.registrar(ejemplo).id); break;
      case 1: s.atender(); if(q.length) h.push(q.shift()); break;
      case 2: s.deshacer(); if(h.length) q.unshift(h.pop()); break;
    }
    assert.deepEqual(ids(s.cola),q);
    assert.deepEqual(ids(s.atendidas),h);
    assert.equal(s.resumen().total,66+h.length);
  }
});
