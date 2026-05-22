#!/usr/bin/env bash
set -euo pipefail

# =============================================================================
# SSH Linker Installer
# =============================================================================
# Detecta Node.js >= 21, instala si falta, instala dependencias npm,
# detecta el shell activo (bash/zsh) y añade el alias 'ssh-linker'.
# =============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_NAME="SSH Linker"
NODE_MIN_MAJOR=21
ALIAS_NAME="ssh-linker"
ALIAS_COMMAND="node ${SCRIPT_DIR}/src/index.js"

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log_info() {
  echo -e "${BLUE}[INFO]${NC} $1"
}

log_ok() {
  echo -e "${GREEN}[OK]${NC} $1"
}

log_warn() {
  echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
  echo -e "${RED}[ERROR]${NC} $1"
}

# ---------------------------------------------------------------------------
# Paso 1: Verificar / Instalar Node.js >= 21
# ---------------------------------------------------------------------------
install_node_via_nvm() {
  log_info "Node.js no encontrado o versión insuficiente. Instalando Node.js ${NODE_MIN_MAJOR} via nvm..."

  export NVM_DIR="${HOME}/.nvm"
  if [ ! -s "${NVM_DIR}/nvm.sh" ]; then
    if ! command -v curl &>/dev/null; then
      log_error "curl no está instalado. Instala curl o descarga nvm manualmente de https://github.com/nvm-sh/nvm"
      exit 1
    fi
    log_info "nvm no encontrado. Instalando nvm..."
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
  fi

  # shellcheck source=/dev/null
  [ -s "${NVM_DIR}/nvm.sh" ] && \. "${NVM_DIR}/nvm.sh"

  nvm install "${NODE_MIN_MAJOR}"
  nvm use "${NODE_MIN_MAJOR}"
  nvm alias default "${NODE_MIN_MAJOR}"

  # Actualizar PATH para la sesión actual
  export PATH="${NVM_DIR}/versions/node/$(nvm current)/bin:${PATH}"
}

check_node() {
  if command -v node &>/dev/null; then
    NODE_VERSION=$(node --version)
    NODE_MAJOR=$(echo "${NODE_VERSION}" | sed -E 's/v?([0-9]+).*/\1/')
    if [ "${NODE_MAJOR}" -ge "${NODE_MIN_MAJOR}" ]; then
      log_ok "Node.js ${NODE_VERSION} detectado (>= ${NODE_MIN_MAJOR})"
      return 0
    else
      log_warn "Node.js ${NODE_VERSION} detectado, pero se requiere >= ${NODE_MIN_MAJOR}"
    fi
  else
    log_warn "Node.js no está instalado."
  fi
  return 1
}

ensure_node() {
  if ! check_node; then
    install_node_via_nvm
    if ! check_node; then
      log_error "No se pudo instalar Node.js >= ${NODE_MIN_MAJOR}. Abortando."
      exit 1
    fi
  fi
}

# ---------------------------------------------------------------------------
# Paso 2: Instalar dependencias npm
# ---------------------------------------------------------------------------
install_dependencies() {
  log_info "Instalando dependencias npm en ${SCRIPT_DIR}..."
  (cd "${SCRIPT_DIR}" && npm install)
  log_ok "Dependencias instaladas."
}

# ---------------------------------------------------------------------------
# Paso 3: Detectar shell activo y archivo de configuración
# ---------------------------------------------------------------------------
detect_shell_rc() {
  local shell_name=""
  local rc_file=""

  # 1. Intentar detectar por la variable SHELL
  if [ -n "${SHELL:-}" ]; then
    shell_name=$(basename "${SHELL}")
  fi

  # 2. Fallback: detectar por proceso padre si no hay SHELL
  if [ -z "${shell_name}" ]; then
    shell_name=$(basename "$(ps -p $$ -o comm= 2>/dev/null)" | sed 's/^-//')
    [ -z "${shell_name}" ] && shell_name="bash"
  fi

  case "${shell_name}" in
    bash)
      rc_file="${HOME}/.bashrc"
      ;;
    zsh)
      rc_file="${HOME}/.zshrc"
      ;;
    fish)
      rc_file="${HOME}/.config/fish/config.fish"
      ;;
    *)
      rc_file="${HOME}/.bashrc"
      log_warn "Shell '${shell_name}' no reconocido. Usando .bashrc por defecto."
      ;;
  esac

  echo "${rc_file}"
}

# ---------------------------------------------------------------------------
# Paso 4: Añadir alias al shell rc
# ---------------------------------------------------------------------------
add_alias() {
  local rc_file="$1"
  local alias_line="alias ${ALIAS_NAME}=\"${ALIAS_COMMAND}\""

  log_info "Detectando shell: $(basename "$(ps -p $$ -o comm= | sed 's/^-//')")"
  log_info "Archivo de configuración del shell: ${rc_file}"

  if [ ! -f "${rc_file}" ]; then
    log_info "${rc_file} no existe. Creándolo..."
    mkdir -p "$(dirname "${rc_file}")"
    touch "${rc_file}"
  fi

  # Verificar si el alias ya existe
  if grep -qF "${alias_line}" "${rc_file}"; then
    log_ok "El alias '${ALIAS_NAME}' ya existe en ${rc_file}"
  else
    log_info "Añadiendo alias '${ALIAS_NAME}' a ${rc_file}..."
    echo "" >> "${rc_file}"
    echo "# Alias para ${PROJECT_NAME}" >> "${rc_file}"
    echo "${alias_line}" >> "${rc_file}"
    log_ok "Alias añadido."
  fi
}

# ---------------------------------------------------------------------------
# Paso 5: Mensaje final
# ---------------------------------------------------------------------------
print_footer() {
  echo ""
  echo -e "${GREEN}========================================${NC}"
  echo -e "${GREEN}  ${PROJECT_NAME} instalado con éxito!${NC}"
  echo -e "${GREEN}========================================${NC}"
  echo ""
  echo "  Comando de ejecución: ${ALIAS_NAME}"
  echo ""
  echo "  Recuerda recargar tu shell para que el alias surta efecto:"
  echo "    source $(detect_shell_rc)"
  echo ""
  echo "  O simplemente abre una nueva terminal."
  echo ""
}

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
main() {
  echo -e "${BLUE}"
  echo "  ======================================"
  echo "    Instalador de ${PROJECT_NAME}"
  echo "  ======================================"
  echo -e "${NC}"

  ensure_node
  install_dependencies

  local rc_file
  rc_file=$(detect_shell_rc)
  add_alias "${rc_file}"

  print_footer
}

main "$@"
