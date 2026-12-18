#!/usr/bin/env bash
# ─── PDF Tools 一键启停脚本 ───
# 用法:
#   ./scripts/dev.sh          启动 dev server (默认端口 3000)
#   ./scripts/dev.sh start    同上
#   ./scripts/dev.sh stop     停止 dev server
#   ./scripts/dev.sh restart  重启 dev server
#   ./scripts/dev.sh status   查看运行状态

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${DEV_PORT:-3000}"
PID_FILE="$PROJECT_DIR/.dev-server.pid"
LOG_FILE="$PROJECT_DIR/.dev-server.log"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

is_running() {
  if [ -f "$PID_FILE" ]; then
    local pid
    pid="$(cat "$PID_FILE")"
    if kill -0 "$pid" 2>/dev/null; then
      return 0
    fi
    rm -f "$PID_FILE"
  fi
  return 1
}

do_start() {
  if is_running; then
    local pid
    pid="$(cat "$PID_FILE")"
    echo -e "${YELLOW}Dev server already running${NC} (PID: $pid, port: $PORT)"
    echo -e "  ${CYAN}http://localhost:$PORT${NC}"
    return 0
  fi

  echo -e "${CYAN}Starting PDF Tools dev server on port $PORT ...${NC}"

  # 启动 dev server，日志写入文件
  nohup npx next dev -p "$PORT" > "$LOG_FILE" 2>&1 &
  local pid=$!
  echo "$pid" > "$PID_FILE"

  # 等待就绪
  local waited=0
  local max_wait=30
  while [ $waited -lt $max_wait ]; do
    if ! kill -0 "$pid" 2>/dev/null; then
      echo -e "${RED}Dev server failed to start. Check log:${NC}"
      echo -e "  cat $LOG_FILE"
      rm -f "$PID_FILE"
      return 1
    fi
    if curl -s -o /dev/null "http://localhost:$PORT" 2>/dev/null; then
      echo -e "${GREEN}Dev server started${NC} (PID: $pid)"
      echo -e "  ${CYAN}http://localhost:$PORT${NC}"
      echo -e "  ${CYAN}http://localhost:$PORT/zh/${NC}"
      echo -e "  Log: $LOG_FILE"
      echo -e "  Stop: $0 stop"
      return 0
    fi
    sleep 1
    waited=$((waited + 1))
  done

  echo -e "${YELLOW}Server PID $pid is running but port $PORT not responding yet.${NC}"
  echo -e "  Check log: cat $LOG_FILE"
  echo -e "  Stop: $0 stop"
}

do_stop() {
  if ! is_running; then
    echo -e "${YELLOW}Dev server is not running${NC}"
    return 0
  fi

  local pid
  pid="$(cat "$PID_FILE")"
  echo -e "${CYAN}Stopping dev server (PID: $pid) ...${NC}"

  # 先尝试优雅关闭
  kill "$pid" 2>/dev/null || true

  local waited=0
  while [ $waited -lt 10 ]; do
    if ! kill -0 "$pid" 2>/dev/null; then
      echo -e "${GREEN}Dev server stopped${NC}"
      rm -f "$PID_FILE"
      return 0
    fi
    sleep 1
    waited=$((waited + 1))
  done

  # 强制杀死
  kill -9 "$pid" 2>/dev/null || true
  rm -f "$PID_FILE"
  echo -e "${GREEN}Dev server killed${NC}"
}

do_status() {
  if is_running; then
    local pid
    pid="$(cat "$PID_FILE")"
    echo -e "${GREEN}Dev server running${NC} (PID: $pid, port: $PORT)"
    echo -e "  ${CYAN}http://localhost:$PORT${NC}"
  else
    echo -e "${YELLOW}Dev server is not running${NC}"
  fi
}

# ─── 主逻辑 ───

cd "$PROJECT_DIR"

ACTION="${1:-start}"

case "$ACTION" in
  start)   do_start ;;
  stop)    do_stop ;;
  restart) do_stop; sleep 1; do_start ;;
  status)  do_status ;;
  log)     tail -f "$LOG_FILE" ;;
  *)
    echo "Usage: $0 {start|stop|restart|status|log}"
    echo ""
    echo "  start    Start dev server (default)"
    echo "  stop     Stop dev server"
    echo "  restart  Restart dev server"
    echo "  status   Check if dev server is running"
    echo "  log      Tail dev server log"
    exit 1
    ;;
esac
