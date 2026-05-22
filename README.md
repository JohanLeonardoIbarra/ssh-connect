# SSH Linker

Aplicación de terminal para gestionar conexiones SSH.

## Requisitos
- Node.js >= 21
- Terminal gráfica (gnome-terminal, xterm, konsole, xfce4-terminal)

## Instalación

```bash
npm install
```

o usar install.sh para instalación automática:

```bash
bash install.sh
```

## Uso

```bash
node src/index.js
```

o después de install.sh:

```bash
ssh-linker
```

## Controles

| Tecla | Acción |
|-------|--------|
| `↑` / `↓` | Navegar dominios |
| `Enter` | Conectar SSH |
| `a` | Agregar dominio |
| `e` | Editar dominio |
| `d` | Eliminar dominio |
| `k` | Agregar llave SSH |
| `r` | Gestionar/borrar llaves |
| `q` | Salir |

## Datos

Los datos se guardan en `~/.config/ssh-linker/config.json`