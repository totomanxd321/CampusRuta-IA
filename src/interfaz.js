'use strict';
const ui = id => document.getElementById(id);
const sistema = new Campus.Sistema();
for (const [campo, valores] of Object.entries({
  origen:Campus.lugares, tipo:Campus.tipos, turno:Campus.turnos, nivel:Campus.niveles
})) {
  for (const valor of valores) ui(campo).add(new Option(valor,valor));
  ui(campo).value = Campus.ejemplo[campo];
}
function datos() {
  return { origen:ui('origen').value, tipo:ui('tipo').value, turno:ui('turno').value,
    nivel:ui('tipo').value === 'Salud' ? 'Regular' : ui('nivel').value,
    criterio:ui('formulario').elements.criterio.value };
}
const coordenadas = {
  Entrada:[81,183], Biblioteca:[226,65], Plaza:[325,180], Rectorado:[218,303],
  Tutorías:[515,65], Laboratorio:[522,204], Tópico:[647,305]
};
function dibujar(plan) {
  const ruta = plan.ruta.camino;
  const activo = lugar => ruta.includes(lugar);
  const trazos = [], etiquetas = [], nodos = [];
  for (const [a,b,min] of Campus.caminos) {
    const [x,y] = coordenadas[a], [u,v] = coordenadas[b];
    const resaltar = activo(a) && activo(b) && Math.abs(ruta.indexOf(a)-ruta.indexOf(b)) === 1;
    const color = resaltar ? '#007658' : '#a4b9af';
    const cx = (x+u)/2, cy = (y+v)/2;
    trazos.push('<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+color+'" stroke-width="'+(resaltar?8:4)+'"/>');
    etiquetas.push('<circle cx="'+cx+'" cy="'+cy+'" r="13" fill="'+(resaltar?'#00674e':'#fff')+'"/>'+
      '<text x="'+cx+'" y="'+(cy+5)+'" font-size="15" fill="'+(resaltar?'white':'#425c58')+'">'+min+'</text>');
  }
  for (const [lugar,[x,y]] of Object.entries(coordenadas)) {
    const ancho = lugar.length*9+28;
    const color = activo(lugar) ? '#11493e' : '#fff';
    const texto = activo(lugar) ? '#fff' : '#264544';
    const r = lugar === plan.destino || lugar === plan.origen;
    nodos.push('<g transform="translate('+x+' '+y+')">'+
      '<rect x="'+(-ancho/2)+'" y="-19" width="'+ancho+'" height="38" rx="10" fill="'+color+'" stroke="'+(r?'#edb550':'#b6ccc1')+'" stroke-width="'+(r?4:1)+'"/>'+
      '<text y="6" fill="'+texto+'" font-size="17">'+lugar+'</text></g>');
  }
  // Solo se generan etiquetas SVG a partir del mapa fijo.
  ui('plano').innerHTML = '<defs><pattern id="puntos" width="18" height="18" patternUnits="userSpaceOnUse"><circle fill="#c6d7cd" cx="5" cy="5" r="1.3"/></pattern></defs>'+
    '<rect width="730" height="374" fill="url(#puntos)"/><g text-anchor="middle" font-weight="600">'+trazos.join('')+etiquetas.join('')+nodos.join('')+'</g>';
}
function actualizar() {
  const p = Campus.planificar(datos());
  ui('campoNivel').hidden = p.tipo === 'Salud';
  ui('servicio').textContent = p.servicio;
  ui('razon').textContent = p.razon;
  ui('trayecto').textContent = p.origen+' → '+p.destino;
  ui('tiempo').textContent = p.ruta.minutos+' min';
  ui('datoBfs').textContent = p.bfs.tramos+' / '+p.bfs.minutos+' min';
  ui('datoMin').textContent = p.minutos.tramos+' / '+p.minutos.minutos+' min';
  ui('metodo').textContent = (p.criterio === 'bfs' ? 'BFS' : 'Dijkstra')+' · '+p.ruta.tramos+(p.ruta.tramos===1?' tramo':' tramos');
  ui('ruta').textContent = p.ruta.camino.join(' → ');
  ui('orden').textContent = 'Orden de exploración · '+p.ruta.orden.join(' › ');
  dibujar(p);
}
function elemento(tipo, texto) {
  const el = document.createElement(tipo);
  el.textContent = texto;
  return el;
}
function listar(id, registros, vacio) {
  const cont = ui(id);
  cont.replaceChildren();
  if (!registros.length) cont.append(elemento('p',vacio));
  for (const f of registros) {
    const fila = elemento('div','');
    fila.className = 'ficha';
    fila.append(elemento('strong','#'+f.id+' · '+f.destino), elemento('span',f.turno+' · '+f.ruta.minutos+' min'));
    cont.append(fila);
  }
}
function mostrarHistorial() {
  const filtro = ui('buscar').value;
  listar('historial',filtro ? [sistema.atendidas.buscar(Number(filtro))].filter(Boolean) : sistema.atendidas.recorrer(),
    filtro ? 'No hay una ficha atendida con ese número.' : 'Aún no hay atenciones en esta sesión.');
}
function gestion() {
  ui('cuenta').textContent = sistema.cola.longitud;
  listar('cola',sistema.cola.recorrer(),'No hay solicitudes pendientes.');
  ui('atender').disabled = !sistema.cola.longitud;
  ui('deshacer').disabled = !sistema.acciones.cima();
  mostrarHistorial();
  const r = sistema.resumen();
  ui('total').textContent = r.total+' atenciones';
  ui('filas').replaceChildren();
  r.filas.forEach(({turno,total},i) => {
    const tr = document.createElement('tr');
    tr.append(elemento('th',turno), ...[...sistema.flujo[i],total].map(x=>elemento('td',x)));
    ui('filas').append(tr);
  });
  ui('ranking').replaceChildren();
  for (const f of r.ranking) {
    const fila = elemento('div',''), fondo = elemento('div',''), barra = elemento('i','');
    fila.className = 'barra';
    barra.style.width = (f.total/r.ranking[0].total*100)+'%';
    fondo.append(barra);
    fila.append(elemento('span',f.turno),fondo,elemento('b',f.total));
    ui('ranking').append(fila);
  }
}
function cambiar(esPlan, mensaje='') {
  ui('vistaPlan').hidden = !esPlan;
  ui('vistaGestion').hidden = esPlan;
  ui('plan').setAttribute('aria-pressed', String(esPlan));
  ui('gestion').setAttribute('aria-pressed', String(!esPlan));
  ui('aviso').textContent = mensaje;
  gestion();
  window.scrollTo(0,0);
}
ui('plan').onclick = ui('volver').onclick = () => cambiar(true);
ui('gestion').onclick = () => cambiar(false);
ui('formulario').onchange = actualizar;
ui('formulario').onsubmit = evento => {
  evento.preventDefault();
  const ficha = sistema.registrar(datos());
  cambiar(false,'Ficha #'+ficha.id+' registrada. '+ficha.ruta.camino.join(' → ')+'.');
};
for (const op of ['atender','deshacer']) {
  ui(op).onclick = () => {
    const f = sistema[op]();
    if (!f) return;
    ui('buscar').value = '';
    ui('aviso').textContent = 'Ficha #'+f.id+(op === 'atender'?' atendida en '+f.destino+'.':' devuelta al inicio de la cola.');
    gestion();
  };
}
ui('buscar').oninput = mostrarHistorial;
actualizar();
gestion();
