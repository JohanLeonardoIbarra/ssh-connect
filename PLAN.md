# Plan SSH Linker — Simple CLI v1.0

## Arquitectura: Vanilla Node.js, sin blessed, sin inquirer

- Todo mediante `process.stdin`, `process.stdout`, `readline` nativo de Node.js.
- Menús: lista de texto con flecha `>` indicando selección.
- Formularios: paso a paso, una pregunta a la vez, sin cancelar.
- Persistencia: `~/.config/ssh-linker/config.json`.

## Flujo de Pantallas

### Pantalla Principal (Menú de Dominios)
```
SSH Linker
============

> servidor-prod
  servidor-test
  mi-vps

Detalles:
  Host: 192.168.1.10
  Usuario: deploy
  Llave: /home/user/.ssh/prod.pem

---
↑↓ Navegar   Enter: Conectar   a: Agregar   e: Editar   d: Eliminar
k: Agregar llave   l: Listar llaves   q: Salir
```

Teclas:
- `↑`/`↓` — mover flecha `>`
- `Enter` — conectar al dominio seleccionado
- `a` — agregar dominio
- `e` — editar dominio seleccionado
- `d` — eliminar dominio seleccionado
- `k` — agregar llave
- `l` — listar/eliminar llaves
- `q` — salir

### Formulario Agregar Dominio
Preguntas una por una:
1. `Nombre:`
2. `Host/IP:`
3. `Usuario:`
4. Muestra lista numerada de llaves registradas, seleccionar número.
5. `Descripcion (opcional):` — enter para vacío.

### Formulario Agregar Llave
1. `Ruta de la llave:`
2. `Nombre para la llave:` — default: nombre del archivo

### Lista de Llaves
```
Llaves registradas:

> prod.pem  (/home/user/.ssh/prod.pem)
  test.pub  (/home/user/.ssh/test.pub)

d: Eliminar seleccionada   Esc: Volver
```

### Confirmación Eliminar
```
¿Eliminar dominio "servidor-prod"? (s/n)
```

## Estructura de Archivos

```
src/
  index.js          # punto de entrada, bucle principal
  config.js         # loadConfig(), saveConfig()
  menu.js           # renderizar menús, leer tecla
  forms.js          # formularios paso a paso
  ssh.js            # connectSSH()
```

## Estrategia de Input (Vanilla)

Usar `readline.createInterface({ input: process.stdin, output: process.stdout })` para formularios.

Para el menú principal, usar `process.stdin.setRawMode(true)` + `process.stdin.on('data', ...)` para capturar teclas individuales sin necesitar Enter.

Cuando se entra a un formulario:
1. Desactivar raw mode
2. Crear readline interface
3. Hacer preguntas en serie
4. Cerrar readline
5. Volver a activar raw mode y mostrar menú

## Datos (JSON)

```json
{
  "domains": [
    { "id": "uuid", "name": "...", "host": "...", "user": "...", "keyPath": "...", "description": "" }
  ],
  "keys": [
    { "id": "uuid", "name": "...", "path": "...", "type": "pem|pub|ppk" }
  ]
}
```

## Requisitos

- Node.js >= 21
- Sin dependencias externas (solo stdlib de Node.js)
- SSH con `ssh` del sistema (spawn exec)
- Terminal detection igual que antes

## No hacer

- NO blessed
- NO inquirer
- NO cajas, bordes, colores ANSI complejos
- NO pruebas automáticas (el usuario prueba manual)
