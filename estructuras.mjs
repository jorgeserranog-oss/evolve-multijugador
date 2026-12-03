// ============================================================================
// Estructuras construibles
// size: [ancho(x), fondo(z)] en unidades
// ============================================================================

export const STRUCTURES = {
  hoguera: { name: 'Hoguera', icon: '🔥', cost: { palo: 4, piedra: 4 }, size: [2.2, 2.2], hp: 80, station: 'fuego', light: 2.2, desc: 'Cocina, calienta e ilumina. Descansa junto al fuego.' },
  refugio: { name: 'Refugio', icon: '⛺', cost: { madera: 6, fibra: 8, palo: 4 }, size: [3.8, 3.8], hp: 150, shelter: true, respawn: true, desc: 'Duerme hasta el amanecer y reaparece aquí.' },
  almacen: { name: 'Almacén', icon: '📦', cost: { madera: 12, piedra: 6, palo: 4 }, size: [3.2, 2.6], hp: 220, storage: true, desc: 'Guarda objetos (30 casillas).' },
  taller: { name: 'Taller', icon: '🔨', cost: { madera: 8, piedra: 4, palo: 4 }, size: [2.8, 2.0], hp: 160, station: 'taller', desc: 'Fabrica herramientas, armas y armaduras.' },
  muro: { name: 'Muro', icon: '🧱', cost: { madera: 3, piedra: 2 }, size: [4.0, 0.8], hp: 260, wall: true, desc: 'Bloquea el paso a las criaturas.' },
  farol: { name: 'Farol', icon: '🏮', cost: { palo: 2, resina: 1, piedra: 1 }, size: [0.8, 0.8], hp: 60, light: 1.6, desc: 'Ilumina la zona de noche.' },
  trampa: { name: 'Trampa de estacas', icon: '⚙️', cost: { palo: 4, piedra: 2 }, size: [2.0, 2.0], hp: 100, trap: true, desc: 'Daña a las criaturas hostiles que la pisan.' },
  horno: { name: 'Horno', icon: '♨️', cost: { piedra: 14, arcilla: 6 }, size: [2.6, 2.6], hp: 240, station: 'horno', desc: 'Funde minerales y cuece ladrillos.' },
  casa: { name: 'Casa', icon: '🏠', cost: { madera: 25, piedra: 15, fibra: 10, cuero: 4 }, size: [6.0, 5.0], hp: 400, shelter: true, respawn: true, storage: true, req: { level: 6 }, desc: 'Refugio completo con almacén.' },
  torre: { name: 'Torre centinela', icon: '🗼', cost: { madera: 14, piedra: 10, lingote_hierro: 2, cuerda: 2 }, size: [2.4, 2.4], hp: 300, tower: true, req: { level: 8 }, desc: 'Dispara a las criaturas hostiles cercanas.' },
  mesa_arcana: { name: 'Mesa arcana', icon: '⚗️', cost: { madera_dura: 8, cristal: 3, lingote_hierro: 2 }, size: [2.6, 1.8], hp: 180, station: 'arcana', req: { level: 10 }, desc: 'Fabrica objetos arcanos y reliquias.' },
};

for (const id in STRUCTURES) STRUCTURES[id].id = id;
export const STRUCTURE_ORDER = ['hoguera', 'refugio', 'taller', 'almacen', 'muro', 'farol', 'trampa', 'horno', 'casa', 'torre', 'mesa_arcana'];
