'use strict';
const campus = require('./src/motor.js');
function demo() {
  const s = new campus.Sistema();
  const mostrar = () => console.log('Total', s.resumen().total, '| Demanda', s.resumen().ranking.map(x=>x.turno+' '+x.total).join(' / '));
  console.log('CAMPUSRUTA IA | Simulación reproducible');
  console.log('Vector de lugares',campus.lugares.join(' | '));
  console.log('Matriz inicial',s.flujo);
  mostrar();
  const a = s.registrar(campus.ejemplo);
  const b = s.registrar({...campus.ejemplo,tipo:'Académica',nivel:'Alto',turno:'Tarde',criterio:'minutos'});
  for (const f of [a,b]) {
    console.log('\nFicha',f.id,'|',f.servicio,'|',f.razon);
    for (const [algoritmo, resultado] of [['BFS',f.bfs],['Dijkstra',f.minutos]]) {
      console.log(algoritmo,resultado.camino.join(' -> '), '|', resultado.minutos,'min');
      console.log('Exploración',resultado.orden.join(' / '));
    }
  }
  console.log('\nCola FIFO', s.cola.recorrer().map(x=>x.id));
  console.log('Se atiende',s.atender().id,'y luego',s.atender().id);
  console.log('Lista de atenciones',s.atendidas.recorrer().map(x=>x.id));
  console.log('Búsqueda de ficha 2',s.atendidas.buscar(2).servicio);
  mostrar();
  console.log('Pila LIFO | Se deshace la atención',s.deshacer().id);
  console.log('En espera',s.cola.recorrer().map(x=>x.id),'| Atendidas',s.atendidas.recorrer().map(x=>x.id));
  console.log('Matriz final',s.flujo);
  mostrar();
}
if (require.main === module) demo();
module.exports = campus;
