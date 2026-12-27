#!/bin/bash
# Starts Fantasy Invaders on consoles with Knulli, or with any system that has PortMaster and a 64-bit ARM processor

# PortMaster, if it is there, knows the console's buttons
XDG_DATA_HOME=${XDG_DATA_HOME:-$HOME/.local/share}
for folder in /opt/system/Tools/PortMaster /opt/tools/PortMaster "$XDG_DATA_HOME/PortMaster" \
  /userdata/system/.local/share/PortMaster /roms/ports/PortMaster /userdata/roms/ports/PortMaster; do
  if [ -f "$folder/control.txt" ]; then
    controlfolder=$folder
    source "$folder/control.txt"
    [ -f "$folder/mod_${CFW_NAME}.txt" ] && source "$folder/mod_${CFW_NAME}.txt"
    get_controls
    [ -n "$sdl_controllerconfig" ] && export SDL_GAMECONTROLLERCONFIG="$sdl_controllerconfig"
    break
  fi
done

GAMEDIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/fantasyinvaders"
[ -d "$GAMEDIR" ] || GAMEDIR="/$directory/ports/fantasyinvaders"
[ -d "$GAMEDIR" ] || GAMEDIR=/userdata/roms/ports/fantasyinvaders
cd "$GAMEDIR" || exit 1

exec > "$GAMEDIR/log.txt" 2>&1
date
uname -a
chmod +x runtime/node 2>/dev/null

export FI_ROOT="$GAMEDIR/game" FI_SAVES="$GAMEDIR/saves.json"
type pm_platform_helper >/dev/null 2>&1 && pm_platform_helper "$GAMEDIR/runtime/node"
./runtime/node app/main.js
echo "closed with code $?"
type pm_finish >/dev/null 2>&1 && pm_finish
