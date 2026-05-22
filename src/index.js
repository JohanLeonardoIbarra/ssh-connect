const { loadConfig, saveConfig } = require('./config');
const { connectSSH } = require('./ssh');
const { renderDomainMenu, renderKeyMenu } = require('./menu');
const { runDomainForm, runKeyForm, confirm } = require('./forms');

let config = loadConfig();
let selectedDomain = 0;
let selectedKey = 0;
let inMenu = true;
let acceptingInput = true;

function clamp(index, max) {
  if (max <= 0) return 0;
  if (index < 0) return max - 1;
  if (index >= max) return 0;
  return index;
}

function clearAndRender() {
  renderDomainMenu(config, selectedDomain);
}

async function handleAddDomain() {
  inMenu = false;
  acceptingInput = false;
  const domain = await runDomainForm(config.keys);
  if (domain) {
    config.domains.push(domain);
    saveConfig(config);
  }
  inMenu = true;
  acceptingInput = true;
  selectedDomain = clamp(selectedDomain, config.domains.length);
  clearAndRender();
}

async function handleEditDomain() {
  if (config.domains.length === 0) return;
  inMenu = false;
  acceptingInput = false;
  const domain = await runDomainForm(config.keys, config.domains[selectedDomain]);
  if (domain) {
    const idx = config.domains.findIndex(d => d.id === domain.id);
    if (idx >= 0) config.domains[idx] = domain;
    saveConfig(config);
  }
  inMenu = true;
  acceptingInput = true;
  clearAndRender();
}

async function handleAddKey() {
  inMenu = false;
  acceptingInput = false;
  const key = await runKeyForm();
  if (key) {
    config.keys.push(key);
    saveConfig(config);
  }
  inMenu = true;
  acceptingInput = true;
  clearAndRender();
}

async function handleDeleteDomain() {
  if (config.domains.length === 0) return;
  inMenu = false;
  acceptingInput = false;
  const ok = await confirm(`Eliminar dominio "${config.domains[selectedDomain].name}"?`);
  if (ok) {
    config.domains = config.domains.filter((_, i) => i !== selectedDomain);
    saveConfig(config);
    selectedDomain = clamp(selectedDomain, config.domains.length);
  }
  inMenu = true;
  acceptingInput = true;
  clearAndRender();
}

async function handleDeleteKey() {
  if (config.keys.length === 0) return;
  inMenu = false;
  acceptingInput = false;
  const ok = await confirm(`Eliminar llave "${config.keys[selectedKey].name}"?`);
  if (ok) {
    config.keys = config.keys.filter((_, i) => i !== selectedKey);
    saveConfig(config);
    selectedKey = clamp(selectedKey, config.keys.length);
  }
  inMenu = true;
  acceptingInput = true;
  clearAndRender();
}

async function handleConnect() {
  if (config.domains.length === 0) return;
  const domain = config.domains[selectedDomain];

  console.log(`\nConectando a ${domain.name} (${domain.user}@${domain.host})...`);
  console.log('Presiona Ctrl+D o escribe "exit" dentro de SSH para volver\n');

  acceptingInput = false;
  process.stdin.pause();
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(false);
  }

  // Evitar que Ctrl+C mate nuestra app mientras SSH corre
  const onSigint = () => {};
  process.on('SIGINT', onSigint);

  try {
    await connectSSH(domain.host, domain.user, domain.keyPath);
  } catch (err) {
    console.log(`\nError: ${err.message}`);
  }

  process.removeListener('SIGINT', onSigint);

  console.log('\n--- Conexion finalizada. Volviendo al menu... ---');
  await new Promise(r => setTimeout(r, 1500));

  // Descartar input pendiente
  process.stdin.resume();
  await new Promise(r => setTimeout(r, 50));

  if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
  }
  acceptingInput = true;
  clearAndRender();
}

function showKeyList() {
  inMenu = false;
  selectedKey = 0;

  function draw() {
    renderKeyMenu(config, selectedKey);
  }

  function onKey(chunk) {
    if (!inMenu) return;

    const key = chunk.toString();
    const code = chunk[0];

    if (code === 27 && chunk.length === 1) {
      process.stdin.removeListener('data', onKey);
      inMenu = true;
      clearAndRender();
      return;
    }

    if (code === 27 && chunk[1] === 91) {
      const seq = chunk[2];
      if (seq === 65) selectedKey = clamp(selectedKey - 1, config.keys.length);
      if (seq === 66) selectedKey = clamp(selectedKey + 1, config.keys.length);
    }

    if (key === 'd' || key === 'D') {
      process.stdin.removeListener('data', onKey);
      handleDeleteKey();
      return;
    }

    draw();
  }

  process.stdin.on('data', onKey);
  draw();
}

async function onMainKey(chunk) {
  if (!acceptingInput) return;
  if (!inMenu) return;

  const key = chunk.toString();
  const code = chunk[0];

  if (key === '\u0003') {
    process.exit(0);
  }

  if (key === 'q' || key === 'Q') {
    process.exit(0);
  }

  if (code === 13 || code === 10) {
    await handleConnect();
    return;
  }

  if (code === 27 && chunk[1] === 91) {
    const seq = chunk[2];
    if (seq === 65) selectedDomain = clamp(selectedDomain - 1, config.domains.length);
    if (seq === 66) selectedDomain = clamp(selectedDomain + 1, config.domains.length);
    clearAndRender();
    return;
  }

  if (key === 'a' || key === 'A') {
    await handleAddDomain();
    return;
  }

  if (key === 'e' || key === 'E') {
    if (config.domains.length === 0) return;
    await handleEditDomain();
    return;
  }

  if (key === 'd' || key === 'D') {
    if (config.domains.length === 0) return;
    await handleDeleteDomain();
    return;
  }

  if (key === 'k' || key === 'K') {
    await handleAddKey();
    return;
  }

  if (key === 'l' || key === 'L') {
    showKeyList();
    return;
  }
}

function runApp() {
  if (!process.stdin.isTTY) {
    console.log('Esta aplicacion requiere ejecutarse en una terminal interactiva (TTY).');
    console.log('Ejemplo: node src/index.js');
    process.exit(1);
  }

  clearAndRender();

  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.on('data', onMainKey);
}

runApp();