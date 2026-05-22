const crypto = require('crypto');
const path = require('path');

function ask(question) {
  return new Promise(resolve => {
    process.stdout.write(`${question} `);
    let input = '';

    function onData(chunk) {
      const code = chunk[0];

      // Enter
      if (code === 13 || code === 10) {
        process.stdout.write('\n');
        process.stdin.removeListener('data', onData);
        resolve(input.trim());
        return;
      }

      // Ctrl+C
      if (code === 3) {
        process.stdout.write('\n');
        process.stdin.removeListener('data', onData);
        resolve('');
        process.exit(0);
        return;
      }

      // Backspace / Delete
      if (code === 127 || code === 8) {
        if (input.length > 0) {
          input = input.slice(0, -1);
          process.stdout.write('\b \b');
        }
        return;
      }

      // Ignore escape sequences (arrows, etc.)
      if (code === 27) return;

      // Regular character
      const char = chunk.toString();
      if (char >= ' ') {
        input += char;
        process.stdout.write(char);
      }
    }

    process.stdin.on('data', onData);
  });
}

async function runDomainForm(existingKeys, domainToEdit = null) {
  const isEditing = domainToEdit !== null;

  const name = await ask('Nombre:');
  if (!name) return null;

  const host = await ask('Host/IP:');
  if (!host) return null;

  const user = await ask('Usuario:');
  if (!user) return null;

  if (existingKeys.length === 0) {
    console.log('No hay llaves registradas. Agrega una primero con la tecla k.');
    await ask('Presiona Enter para continuar...');
    return null;
  }

  console.log('Llaves disponibles:');
  existingKeys.forEach((k, i) => {
    console.log(`  ${i + 1}. ${k.name} (${k.path})`);
  });

  const keyIndexStr = await ask('Selecciona numero de llave:');
  const keyIndex = parseInt(keyIndexStr, 10) - 1;
  if (isNaN(keyIndex) || keyIndex < 0 || keyIndex >= existingKeys.length) {
    console.log('Seleccion invalida.');
    await ask('Presiona Enter para continuar...');
    return null;
  }

  const description = await ask('Descripcion (opcional):');

  return {
    id: isEditing ? domainToEdit.id : crypto.randomUUID(),
    name,
    host,
    user,
    keyPath: existingKeys[keyIndex].path,
    description,
  };
}

async function runKeyForm() {
  const keyPath = await ask('Ruta de la llave:');
  if (!keyPath) return null;

  const defaultName = path.basename(keyPath) || 'llave';
  const nameAnswer = await ask(`Nombre para la llave [${defaultName}]:`);
  const name = nameAnswer || defaultName;

  let type = 'pem';
  if (keyPath.endsWith('.pub')) type = 'pub';
  else if (keyPath.endsWith('.ppk')) type = 'ppk';

  return {
    id: crypto.randomUUID(),
    name,
    path: keyPath,
    type,
  };
}

async function confirm(message) {
  const answer = await ask(`${message} (s/n):`);
  return answer.toLowerCase() === 's';
}

module.exports = { runDomainForm, runKeyForm, confirm };