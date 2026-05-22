function clearScreen() {
  process.stdout.write('\x1B[2J\x1B[H');
}

function renderDomainMenu(config, selectedIndex) {
  clearScreen();
  console.log('SSH Linker');
  console.log('============\n');

  if (config.domains.length === 0) {
    console.log('No hay dominios registrados.\n');
  } else {
    config.domains.forEach((d, i) => {
      const marker = i === selectedIndex ? '>' : ' ';
      console.log(`${marker} ${d.name}`);
    });
    console.log();
  }

  const domain = config.domains[selectedIndex];
  if (domain) {
    console.log('Detalles:');
    console.log(`  Host:      ${domain.host}`);
    console.log(`  Usuario:   ${domain.user}`);
    console.log(`  Llave:     ${domain.keyPath}`);
    if (domain.description) console.log(`  Desc:      ${domain.description}`);
    console.log();
  }

  console.log('---');
  console.log('↑↓ Navegar   Enter: Conectar   a: Agregar   e: Editar   d: Eliminar');
  console.log('k: Agregar llave   l: Listar llaves   q: Salir');
}

function renderKeyMenu(config, selectedIndex) {
  clearScreen();
  console.log('Llaves registradas');
  console.log('==================\n');

  if (config.keys.length === 0) {
    console.log('No hay llaves registradas.\n');
  } else {
    config.keys.forEach((k, i) => {
      const marker = i === selectedIndex ? '>' : ' ';
      console.log(`${marker} ${k.name}  (${k.path})`);
    });
    console.log();
  }

  console.log('---');
  console.log('↑↓ Navegar   d: Eliminar seleccionada   Esc: Volver');
}

module.exports = { clearScreen, renderDomainMenu, renderKeyMenu };