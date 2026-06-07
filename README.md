# RosettaMC

**Write a Minecraft plugin once. Transpile for both LegacyScriptEngine (BDS) and MC-JS (Paper/Spigot).**

RosettaMC is a CLI transpiler that takes a unified TypeScript plugin source and produces platform-specific JavaScript outputs. Your code imports from a unified API — the transpiler bundles the correct platform adapter via rolldown at build time.

---

## Quick Start

```bash
# Install
npm install -g rosettamc

# Write your plugin
cat > my-plugin.ts << 'EOF'
import { Event, Command, Player, Server } from 'rosettamc';

Server.onEnable(() => {
  Command.register('hello', 'Say hello', (ctx) => {
    ctx.reply('Hello, ' + (ctx.getPlayer()?.getName() ?? 'Console') + '!');
  });

  Event.listen('player.join', (ctx) => {
    const p = ctx.getPlayer();
    if (p) Player.sendMessage(p, 'Welcome!');
  });
});
EOF

# Build for both platforms
rosettamc build my-plugin.ts --target lse  -o dist
rosettamc build my-plugin.ts --target mcjs -o dist

# Output: dist/my-plugin.lse.js  and  dist/my-plugin.mcjs.js
```

---

## Target Platforms

| Platform | Runtime | Server | JS Engine |
|---|---|---|---|
| `lse`  | LegacyScriptEngine | LeviLamina (BDS) | QuickJS / Node.js |
| `mcjs` | MC-JS             | Paper / Spigot    | Rhino (Mozilla) |

---

## Unified API

All modules are imported from `'rosettamc'`:

| Module | Description |
|---|---|
| `Event` | Listen to server events |
| `Command` | Register player/console commands |
| `Player` | Player management (message, teleport, inventory, gamemode) |
| `Item` | Item stack creation and manipulation |
| `Block` | Block get/set/break operations |
| `World` | World time, weather, explosions |
| `Server` | Broadcast, command execution, lifecycle hooks |
| `Scheduler` | Delayed and repeating tasks |
| `GUI` | Simple and custom form dialogs |
| `Database` | Key-value persistence |
| `File` | File read/write/delete |
| `Network` | HTTP GET/POST requests |
| `Logger` | Server console logging |
| `Color` | Color code translation and stripping |
| `Utils` | JSON, hash, encode/decode, random utilities |

See [docs/api.md](docs/api.md) for complete API reference.

---

## Example

A feature-rich example plugin is at [example/essential-kit.unified.ts](example/essential-kit.unified.ts).

It demonstrates: join/quit messages, `/kit` GUI, `/home` / `/sethome`, heal command, auto-broadcast, player chat filtering, persistent data via Database, cooldowns, and colored messages.

```
rosettamc build example/essential-kit.unified.ts --target lse  -o dist
rosettamc build example/essential-kit.unified.ts --target mcjs -o dist
```

---

## How It Works

```
plugin.ts  ───→  rolldown (resolve alias) ───→  lse-adapter.ts  ───→  plugin.lse.js
plugin.ts  ───→  rolldown (resolve alias) ───→  mcjs-adapter.ts ───→  plugin.mcjs.js
```

1. User imports from `'rosettamc'` (e.g. `import { Event } from 'rosettamc'`).
2. At build time, rolldown resolves the import to the target platform adapter via a plugin.
3. The adapter implements the unified API using the platform's native globals (`mc.*` for LSE, `api.*` for MC-JS).
4. A lifecycle footer is appended to handle `onEnable`/`onDisable` for each platform.

No AST transformation. Pure shim injection.

---

## Platform Differences

| Feature | LSE | MC-JS |
|---|---|---|
| Player object | JS object with direct props (`.name`) | Bukkit Java object (wrapped) |
| Color codes | `§` native | `&` converted via shim |
| NBT | Full NBT API | Not available |
| Economy | `money.*` built-in | Requires Vault (optional) |
| Simulated players | Supported | Not available |
| GUI | SimpleForm / CustomForm | SimpleForm via Inventory GUI |
| Database | KVDB | Stub (SQLite via `api.*` not implemented) |
| Particle | `ParticleSpawner` | `api.spawnParticle` |
| Events | `mc.listen("onJoin", cb)` | `api.registerEvent("player.PlayerJoinEvent", cb)` |
| Commands | `mc.newCommand` builder | `api.registerCommand` |

---

## Project Structure

```
rosettamc/
├── bin/rosettamc.js              # CLI entry point
├── src/
│   ├── cli/index.ts              # Commander CLI
│   ├── transpiler/index.ts       # rolldown-based bundler
│   ├── shims/
│   │   ├── lse-adapter.ts        # LSE adapter (mc.*, player.*)
│   │   └── mcjs-adapter.ts       # MC-JS adapter (api.*, Bukkit.*)
│   └── types/
│       ├── unified.d.ts          # Unified API TypeScript declarations
│       ├── lse-ambient.d.ts      # LSE global type stubs
│       └── mcjs-ambient.d.ts     # MC-JS global type stubs
├── docs/api.md                   # Full API documentation
├── example/
│   └── essential-kit.unified.ts  # Example plugin
├── README.md
├── package.json
└── tsconfig.json
```

---

## License

MIT
