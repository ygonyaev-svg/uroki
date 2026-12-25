#!/bin/bash
# Печать прописей: Мак раз в 15 секунд спрашивает очередь «Уроков» и печатает лист на домашнем HP.
# Стоит как ~/Library/LaunchAgents/com.uroki.propisi.plist, лежит в ~/Library/Application Support/uroki-propisi/.
# Выключить: launchctl bootout gui/$(id -u)/com.uroki.propisi
Q="${PROPISI_PRINTER:-HP_LaserJet_Pro_MFP_M125nw_2}"
HOST="${PROPISI_HOST:-DEV2DA9DE.local}"
API='https://script.google.com/macros/s/AKfycbzlcMocKjYfldhFSe25-6w9_HVEN0sXMmlJrbj1VWuqMhHvQo5Fs-M0J7zZW2sDYEM3sw/exec?action=prq'
PDF='https://ygonyaev-svg.github.io/uroki/propisi'
DIR="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$DIR/pdf"
log(){ echo "$(date '+%F %T') $*" >> "$DIR/log.txt"; }
api(){ curl -sL -m 30 "$API&$1"; }
report(){ for _ in 1 2 3; do api "op=set&id=$1&st=$2" | grep -q '"ok":true' && return; sleep 3; done; log "$1: итог $2 не ушёл"; }
print_one(){ # id лист
  local f="$DIR/pdf/$2.pdf" job out
  curl -sfL -m 30 -o "$f.new" "$PDF/$2.pdf" && head -c 5 "$f.new" | grep -q '%PDF-' && mv "$f.new" "$f"
  [ -s "$f" ] || { log "$1 $2: нет файла"; return 1; }
  nc -z -G 3 "$HOST" 631 >/dev/null 2>&1 || { log "$1 $2: принтер не в сети"; return 1; }
  out=$(lp -d "$Q" -n 1 -o media=A4 -o sides=one-sided -t "Пропись $2" "$f" 2>&1) || { log "$1 $2: lp не принял: $out"; return 1; }
  job=$(grep -oE "$Q-[0-9]+" <<< "$out" | head -1) # ответ lp на языке системы, номер задания одинаков
  [ -n "$job" ] || { log "$1 $2: отправлено, номер задания не найден: $out"; return 0; }
  for _ in $(seq 1 60); do LC_ALL=C lpstat -W not-completed -o "$Q" 2>/dev/null | grep -q "^$job " || { log "$1 $2: напечатано ($job)"; return 0; }; sleep 2; done
  cancel "$job"; log "$1 $2: принтер не допечатал за 2 минуты, задание снято"; return 1
}
while :; do
  read -r id sheet <<< "$(api 'op=take')"
  if [[ "$id" =~ ^q[a-z0-9]+$ && "$sheet" =~ ^[er][0-9]{1,2}$ ]]; then
    if print_one "$id" "$sheet"; then report "$id" done; else report "$id" err; fi
  fi
  [ "$(wc -c < "$DIR/log.txt" 2>/dev/null || echo 0)" -gt 200000 ] && tail -100 "$DIR/log.txt" > "$DIR/log.tmp" && mv "$DIR/log.tmp" "$DIR/log.txt"
  sleep 15
done
