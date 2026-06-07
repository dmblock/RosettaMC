# RosettaMC API Reference

All modules are exported from `'rosettamc'`.

```typescript
import { Event, Command, Player, Item, Block, World, Server, Scheduler, GUI, Database, File, Network, Logger, Color, Utils } from 'rosettamc';
```

---

## Event

Listen to server events.

```typescript
Event.listen(eventName: string, handler: (ctx: EventContext) => void): boolean
```

### Event Names

**Player Events**

| Name | Fires when | LSE native | MC-JS native |
|---|---|---|---|
| `player.join` | Player joins the server | `onJoin` | `PlayerJoinEvent` |
| `player.left` | Player leaves | `onLeft` | `PlayerQuitEvent` |
| `player.pre-join` | Player begins joining | `onPreJoin` | `PlayerPreLoginEvent` |
| `player.chat` | Player sends chat | `onChat` | `AsyncPlayerChatEvent` |
| `player.command` | Player runs a command | `onPlayerCmd` | `PlayerCommandPreprocessEvent` |
| `player.die` | Player dies | `onPlayerDie` | `PlayerDeathEvent` |
| `player.respawn` | Player respawns | `onRespawn` | `PlayerRespawnEvent` |
| `player.destroy-block` | Player breaks a block | `onDestroyBlock` | `BlockBreakEvent` |
| `player.place-block` | Player places a block | `onPlaceBlock` | `BlockPlaceEvent` |
| `player.attack-entity` | Player attacks entity | `onAttackEntity` | `EntityDamageByEntityEvent` |
| `player.drop-item` | Player drops item | `onDropItem` | `PlayerDropItemEvent` |
| `player.take-item` | Player picks up item | `onTakeItem` | `PlayerPickupItemEvent` |
| `player.eat` | Player starts eating | `onEat` | `PlayerItemConsumeEvent` |
| `player.interact-entity` | Player interacts with entity | `onPlayerInteractEntity` | `PlayerInteractEntityEvent` |
| `player.swing` | Player swings hand | `onPlayerSwing` | — |
| `player.jump` | Player jumps | `onJump` | — |
| `player.sneak` | Player sneaks | `onSneak` | — |
| `player.inventory-change` | Inventory slot changes | `onInventoryChange` | `InventoryClickEvent` |
| `player.bed-enter` | Player enters bed | `onBedEnter` | `PlayerBedEnterEvent` |
| `player.experience-add` | Player gains XP | `onExperienceAdd` | `PlayerExpChangeEvent` |
| `player.change-dim` | Player changes dimension | `onChangeDim` | — |
| `player.open-inventory` | Player opens inventory | `onOpenInventory` | — |
| `player.consume-totem` | Player uses totem | `onConsumeTotem` | — |
| `player.effect-added` | Effect applied to player | `onEffectAdded` | — |
| `player.effect-removed` | Effect removed from player | `onEffectRemoved` | — |

**Block Events**

| Name | Fires when | LSE native | MC-JS native |
|---|---|---|---|
| `block.interact` | Player interacts with block | `onBlockInteracted` | — |
| `block.change` | Block changes | `onBlockChanged` | — |
| `block.explode` | Block explodes | `onBlockExplode` | `BlockExplodeEvent` |
| `block.fire-spread` | Fire spreads | `onFireSpread` | — |
| `block.dispense` | Dispenser dispenses | `onDispenseItem` | — |
| `block.hopper-search` | Hopper searches for items | `onHopperSearchItem` | — |
| `block.hopper-push` | Hopper pushes items | `onHopperPushOut` | — |
| `block.piston-try-push` | Piston tries to push | `onPistonTryPush` | — |
| `block.farmland-decay` | Farmland decays | `onFarmLandDecay` | — |
| `block.liquid-flow` | Liquid flows | `onLiquidFlow` | — |

**Entity Events**

| Name | Fires when | LSE native | MC-JS native |
|---|---|---|---|
| `entity.die` | Entity dies | `onMobDie` | `EntityDeathEvent` |
| `entity.hurt` | Entity is hurt | `onMobHurt` | `EntityDamageEvent` |
| `entity.explode` | Entity explodes | `onEntityExplode` | `ExplosionPrimeEvent` |
| `entity.ride` | Entity starts riding | `onRide` | — |
| `entity.spawn-projectile` | Entity shoots projectile | `onSpawnProjectile` | — |
| `entity.try-spawn` | Mob tries to spawn | `onMobTrySpawn` | — |
| `entity.spawned` | Mob spawns | `onMobSpawned` | — |

**Server Events**

| Name | Fires when | LSE native | MC-JS native |
|---|---|---|---|
| `server.tick` | Every server tick | `onTick` | — |
| `server.started` | Server finishes loading | `onServerStarted` | `ServerLoadEvent` |
| `server.console-cmd` | Console runs command | `onConsoleCmd` | — |
| `server.score-changed` | Score changes | `onScoreChanged` | — |

### EventContext

```typescript
interface EventContext {
  getPlayer(): PlayerLike | null;
  getEntity(): EntityLike | null;
  getBlock(): BlockLike | null;
  getWorld(): WorldLike | null;
  setCancelled(v: boolean): void;
  isCancelled(): boolean;
  get(name: string): any;     // Raw event property access
  args: any[];                 // Raw arguments from listener
}
```

### Example

```typescript
Event.listen('player.join', (ctx) => {
  const p = ctx.getPlayer();
  if (p) p.sendMessage('Welcome!');
});

Event.listen('player.chat', (ctx) => {
  const msg = ctx.get('message');
  if (typeof msg === 'string' && msg.includes('badword')) {
    ctx.setCancelled(true);
  }
});
```

---

## Command

Register commands.

```typescript
Command.register(name: string, description: string, executor: (ctx: CommandContext) => number | void): boolean
```

### CommandContext

```typescript
interface CommandContext {
  sender: PlayerLike | null;
  args: string[];
  isPlayer(): boolean;
  isConsole(): boolean;
  getPlayer(): PlayerLike | null;
  reply(msg: string): void;
}
```

### Example

```typescript
Command.register('broadcast', 'Broadcast a message', (ctx) => {
  if (ctx.args.length === 0) {
    ctx.reply('Usage: /broadcast <message>');
    return;
  }
  const msg = Color.translate('&6[Broadcast] &f' + ctx.args.join(' '));
  Server.broadcast(msg);
});

Command.register('gamemode', 'Change gamemode', (ctx) => {
  if (!ctx.isPlayer()) { ctx.reply('Console cannot use this'); return; }
  const mode = ctx.args[0];
  const modes: Record<string, number> = { s: 0, survival: 0, c: 1, creative: 1, a: 2, adventure: 2, sp: 3, spectator: 3 };
  const num = modes[mode?.toLowerCase()];
  if (num === undefined) { ctx.reply('Usage: /gamemode <survival|creative|adventure|spectator>'); return; }
  Player.setGameMode(ctx.getPlayer()!, num);
  ctx.reply('Gamemode updated');
});
```

---

## Player

Player management utilities. Wraps player objects from both platforms.

```typescript
// Lookup
Player.get(name: string): PlayerLike | null;
Player.getExact(name: string): PlayerLike | null;
Player.getAll(): PlayerLike[];
Player.isOnline(name: string): boolean;

// Messaging
Player.broadcast(message: string): void;
Player.sendMessage(player: PlayerLike, message: string): void;

// Management
Player.kick(player: PlayerLike, reason?: string): void;
Player.teleport(player: PlayerLike, loc: Location): boolean;

// Health
Player.getHealth(player: PlayerLike): number;
Player.setHealth(player: PlayerLike, hp: number): void;
Player.getMaxHealth(player: PlayerLike): number;

// Food
Player.getFoodLevel(player: PlayerLike): number;
Player.setFoodLevel(player: PlayerLike, v: number): void;
Player.getSaturation(player: PlayerLike): number;
Player.setSaturation(player: PlayerLike, v: number): void;

// GameMode
Player.getGameMode(player: PlayerLike): number;   // 0=survival, 1=creative, 2=adventure, 3=spectator
Player.setGameMode(player: PlayerLike, mode: number): void;

// Inventory
Player.giveItem(player: PlayerLike, item: ItemStack): boolean;
Player.clearInventory(player: PlayerLike): void;
Player.getHand(player: PlayerLike): ItemStack | null;
Player.getOffHand(player: PlayerLike): ItemStack | null;

// Experience
Player.getLevel(player: PlayerLike): number;
Player.setLevel(player: PlayerLike, v: number): void;
Player.getExp(player: PlayerLike): number;
Player.setExp(player: PlayerLike, v: number): void;

// Status
Player.getPing(player: PlayerLike): number;
Player.getLocale(player: PlayerLike): string;
Player.isSneaking(player: PlayerLike): boolean;
Player.isSprinting(player: PlayerLike): boolean;
Player.isSleeping(player: PlayerLike): boolean;
Player.isFlying(player: PlayerLike): boolean;
Player.isCreative(player: PlayerLike): boolean;
Player.isSurvival(player: PlayerLike): boolean;
Player.isSpectator(player: PlayerLike): boolean;
Player.isAdventure(player: PlayerLike): boolean;
Player.isOP(player: PlayerLike): boolean;
```

### PlayerLike

```typescript
interface PlayerLike {
  getName(): string;
  getXuid(): string | null;
  getUUID(): string | null;
  sendMessage(msg: string): void;
  kick(reason?: string): void;
  teleport(loc: Location): boolean;
  getHealth(): number;
  setHealth(hp: number): void;
  getMaxHealth(): number;
  getGameMode(): number;
  setGameMode(mode: number): void;
  giveItem(item: ItemStack): boolean;
  getInventory(): Inventory;
  getHand(): ItemStack | null;
  getOffHand(): ItemStack | null;
  getLevel(): number;
  setLevel(v: number): void;
  isOnline(): boolean;
  getPing(): number;
  getLocale(): string;
  isSneaking(): boolean;
  isSprinting(): boolean;
  isSleeping(): boolean;
  isFlying(): boolean;
  isCreative(): boolean;
  isSurvival(): boolean;
  isSpectator(): boolean;
  isAdventure(): boolean;
  isOP(): boolean;
  getLocation(): Location;
  getWorld(): WorldLike;
}
```

### Example

```typescript
import { Player, Color } from 'rosettamc';

// Broadcast to all players
Player.broadcast(Color.translate('&6Server announcement!'));

// Give item to specific player
const target = Player.get('Steve');
if (target) {
  const diamond = Item.create('minecraft:diamond', 16);
  Player.giveItem(target, diamond);
}

// Kick with reason
Player.kick(somePlayer, Color.translate('&cYou were banned'));

// Teleport
Player.teleport(player, destinationLocation);
```

---

## Item

Item stack creation and manipulation.

```typescript
Item.create(type: string, amount?: number): ItemStack;
Item.getType(item: ItemStack): string;
Item.setType(item: ItemStack, type: string): void;
Item.getAmount(item: ItemStack): number;
Item.setAmount(item: ItemStack, n: number): void;
Item.getDisplayName(item: ItemStack): string | null;
Item.setDisplayName(item: ItemStack, name: string): void;
Item.getLore(item: ItemStack): string[];
Item.setLore(item: ItemStack, lines: string[]): void;
Item.getDamage(item: ItemStack): number;
Item.setDamage(item: ItemStack, d: number): void;
```

### ItemStack

```typescript
interface ItemStack {
  getType(): string;
  setType(type: string): void;
  getAmount(): number;
  setAmount(n: number): void;
  getDisplayName(): string | null;
  setDisplayName(name: string): void;
  getLore(): string[];
  setLore(lines: string[]): void;
  getDamage(): number;
  setDamage(d: number): void;
  clone(): ItemStack;
  isNull(): boolean;
}
```

### Example

```typescript
import { Item, Color } from 'rosettamc';

// Create a named item
const sword = Item.create('minecraft:iron_sword', 1);
Item.setDisplayName(sword, Color.translate('&b&lHero Sword'));
Item.setLore(sword, [
  Color.translate('&7A legendary blade'),
  Color.translate('&e+5 Attack Damage'),
]);
Item.setDamage(sword, 0); // Full durability

// Give to player
Player.giveItem(player, sword);

// Stack manipulation
const diamonds = Item.create('minecraft:diamond', 64);
Item.setAmount(diamonds, 32);
```

---

## Block

Block operations in the world.

```typescript
Block.get(world: WorldLike, x: number, y: number, z: number): BlockLike;
Block.set(world: WorldLike, x: number, y: number, z: number, type: string): void;
Block.getType(block: BlockLike): string;
Block.breakBlock(block: BlockLike, drop?: boolean): void;
Block.getNbt(block: BlockLike): Record<string, any> | null;
```

### Example

```typescript
import { Block, World, Server } from 'rosettamc';

const world = Server.getWorld('world');
if (world) {
  // Get block
  const block = Block.get(world, 100, 64, 100);
  const type = Block.getType(block); // e.g. "minecraft:stone"

  // Set block
  Block.set(world, 100, 65, 100, 'minecraft:diamond_block');

  // Break block
  Block.breakBlock(block, true);
}
```

---

## World

World time, weather, and effects.

```typescript
World.get(name: string): WorldLike | null;
World.getAll(): WorldLike[];

// Time
World.getTime(world: WorldLike): number;
World.setTime(world: WorldLike, t: number): void;

// Weather
World.getWeather(world: WorldLike): number;   // 0=clear, 1=rain/thunder
World.setWeather(world: WorldLike, w: number): void;
World.isThundering(world: WorldLike): boolean;
World.setThundering(world: WorldLike, v: boolean): void;
World.hasStorm(world: WorldLike): boolean;
World.setStorm(world: WorldLike, v: boolean): void;

// Difficulty
World.getDifficulty(world: WorldLike): string;
World.setDifficulty(world: WorldLike, d: string): void;

// Spawn
World.getSpawnLocation(world: WorldLike): Location;
World.setSpawnLocation(world: WorldLike, loc: Location): void;

// Effects
World.createExplosion(world: WorldLike, loc: Location, power: number): void;
World.strikeLightning(world: WorldLike, loc: Location): void;

// Entities
World.getPlayers(world: WorldLike): PlayerLike[];
```

### WorldLike

```typescript
interface WorldLike {
  getName(): string;
  getTime(): number;
  setTime(t: number): void;
  isThundering(): boolean;
  setThundering(v: boolean): void;
  hasStorm(): boolean;
  setStorm(v: boolean): void;
  getDifficulty(): string;
  setDifficulty(d: string): void;
  getSpawnLocation(): Location;
  setSpawnLocation(loc: Location): void;
  getPlayers(): PlayerLike[];
  getEntities(): EntityLike[];
}
```

---

## Server

Server-level operations.

```typescript
Server.broadcast(message: string): void;
Server.executeCommand(cmd: string): boolean;
Server.getOnlinePlayers(): PlayerLike[];
Server.getMaxPlayers(): number;
Server.getMotd(): string;
Server.getVersion(): string;
Server.getWorld(name: string): WorldLike | null;
Server.getWorlds(): WorldLike[];
Server.setMotd(motd: string): void;
Server.getTime(): number;
Server.setTime(t: number): void;
Server.onEnable(callback: () => void): void;
Server.onDisable(callback: () => void): void;
Server.getPluginName(): string;
Server.getPluginVersion(): string;
```

### Example

```typescript
import { Server, Scheduler, Color } from 'rosettamc';

Server.onEnable(() => {
  Server.broadcast(Color.translate('&aPlugin loaded!'));

  Scheduler.interval(1200, () => {
    const players = Server.getOnlinePlayers();
    Server.broadcast(`Players online: ${players.length}`);
  });
});

Server.onDisable(() => {
  Server.executeCommand('save-all');
  Server.broadcast(Color.translate('&cPlugin unloading...'));
});
```

---

## Scheduler

Task scheduling — all times in ticks (20 ticks = 1 second).

```typescript
Scheduler.delay(ticks: number, callback: () => void): Task;
Scheduler.interval(ticks: number, callback: () => void): Task;
Scheduler.run(callback: () => void): Task;
Scheduler.runAsync(callback: () => void): Task;
Scheduler.cancel(task: Task): void;
```

### Task

```typescript
interface Task {
  cancel(): void;
  isCancelled(): boolean;
}
```

### Example

```typescript
import { Scheduler, Server } from 'rosettamc';

// Run once after 5 seconds
Scheduler.delay(100, () => {
  Server.broadcast('5 seconds have passed!');
});

// Run every 30 seconds
const timer = Scheduler.interval(600, () => {
  Server.broadcast('This message repeats every 30 seconds');
});

// Cancel after 5 minutes
Scheduler.delay(6000, () => {
  Scheduler.cancel(timer);
});

// Run on next tick
Scheduler.run(() => {
  Server.executeCommand('say Running now');
});
```

---

## GUI

Form dialogs for player interaction.

### SimpleForm

```typescript
GUI.createSimple(title: string, content: string): SimpleForm;

interface SimpleForm {
  setTitle(title: string): SimpleForm;
  setContent(content: string): SimpleForm;
  addButton(text: string, image?: string): SimpleForm;
  show(player: PlayerLike, callback: (player: PlayerLike, index: number) => void): void;
}
```

### CustomForm

```typescript
GUI.createCustom(title: string): CustomForm;

interface CustomForm {
  setTitle(title: string): CustomForm;
  addLabel(text: string): CustomForm;
  addInput(title: string, placeholder?: string, defaultValue?: string): CustomForm;
  addSwitch(title: string, defaultValue?: boolean): CustomForm;
  addDropdown(title: string, options: string[], defaultIndex?: number): CustomForm;
  addSlider(title: string, min: number, max: number, step?: number, defaultVal?: number): CustomForm;
  addStepSlider(title: string, steps: string[], defaultIndex?: number): CustomForm;
  show(player: PlayerLike, callback: (player: PlayerLike, results: Record<string, any>) => void): void;
}
```

### Example

```typescript
import { GUI, Color } from 'rosettamc';

// Simple form with buttons
const form = GUI.createSimple(Color.translate('&8Menu'), Color.translate('&7Select an option:'));
form.addButton(Color.translate('&aOption 1\n&7Click me!'));
form.addButton(Color.translate('&bOption 2'));
form.addButton(Color.translate('&cClose'));

form.show(player, (p, index) => {
  switch (index) {
    case 0: p.sendMessage('You chose Option 1'); break;
    case 1: p.sendMessage('You chose Option 2'); break;
  }
});

// Custom form with inputs
const custom = GUI.createCustom(Color.translate('&8Settings'));
custom.addInput('Name', 'Enter your name', 'Player');
custom.addSwitch('PvP Mode', true);
custom.addDropdown('Region', ['Lobby', 'Survival', 'Creative'], 0);
custom.addSlider('Volume', 0, 100, 10, 50);

custom.show(player, (p, results) => {
  p.sendMessage(`Name: ${results['Name']}`);
  p.sendMessage(`PvP: ${results['PvP Mode']}`);
});
```

---

## Database

Simple key-value persistence. Data persists across server restarts.

```typescript
Database.open(path: string): DatabaseConnection;

interface DatabaseConnection {
  get(key: string): string | null;
  set(key: string, value: string): boolean;
  del(key: string): boolean;
  listKeys(): string[];
  close(): void;
}
```

### Example

```typescript
import { Database } from 'rosettamc';

const db = Database.open('my_plugin_data');

// Write
db.set('player_steve_home', '100,64,200');
db.set('player_steve_balance', '5000');

// Read
const home = db.get('player_steve_home');
const balance = parseInt(db.get('player_steve_balance') || '0');

// List all keys
const keys = db.listKeys();

// Delete
db.del('player_steve_temp');

// Cleanup on disable
Server.onDisable(() => {
  db.close();
});
```

---

## File

File system operations (within plugin data directory).

```typescript
File.read(path: string): string | null;
File.write(path: string, content: string): boolean;
File.append(path: string, content: string): boolean;
File.exists(path: string): boolean;
File.remove(path: string): boolean;
File.isDirectory(path: string): boolean;
File.list(path: string): string[];
File.createDirectory(path: string): boolean;
```

### Example

```typescript
import { File, Utils } from 'rosettamc';

// Save config
const config = { prefix: '[MyPlugin]', enabled: true, maxPlayers: 50 };
File.write('config.json', Utils.toJson(config, true));

// Read config
const raw = File.read('config.json');
if (raw) {
  const cfg = Utils.parseJson(raw);
  console.log('Prefix:', cfg.prefix);
}

// Check existence
if (!File.exists('data/')) {
  File.createDirectory('data/');
}
```

---

## Network

HTTP requests.

```typescript
Network.httpGet(url: string): string | null;
Network.httpPost(url: string, data: string): string | null;
Network.httpGetAsync(url: string, callback: (data: string | null, err: string | null) => void): void;
Network.httpPostAsync(url: string, data: string, callback: (data: string | null, err: string | null) => void): void;
```

### Example

```typescript
import { Network, Utils } from 'rosettamc';

// Sync GET
const response = Network.httpGet('https://api.example.com/version');
if (response) {
  const data = Utils.parseJson(response);
}

// Async GET
Network.httpGetAsync('https://api.example.com/data', (data, err) => {
  if (err) {
    Logger.error('Network error: ' + err);
    return;
  }
  Logger.info('Received: ' + data);
});

// POST JSON
const payload = Utils.toJson({ player: 'Steve', action: 'login' });
const result = Network.httpPost('https://api.example.com/log', payload);
```

---

## Logger

Console logging.

```typescript
Logger.info(...args: any[]): void;
Logger.warn(...args: any[]): void;
Logger.error(...args: any[]): void;
Logger.debug(...args: any[]): void;
Logger.setTitle(title: string): void;
```

### Example

```typescript
import { Logger, Color } from 'rosettamc';

Logger.setTitle('MyPlugin');
Logger.info('Plugin initialized');
Logger.warn(Color.translate('&eConfiguration missing, using defaults'));
Logger.error('Failed to load data: ' + errorMessage);
Logger.debug('join(): player=' + player.getName());
```

---

## Color

Color code handling.

```typescript
Color.translate(text: string): string;   // & → § (MC-JS) / passthrough (LSE)
Color.strip(text: string): string;       // Remove all color codes
```

### Example

```typescript
import { Color } from 'rosettamc';

const msg = Color.translate('&a&lHello &e&lWorld!');
// LSE output: §a§lHello §e§lWorld!
// MC-JS output: §a§lHello §e§lWorld!

const plain = Color.strip(msg); // "Hello World!"
```

---

## Utils

Utility functions.

```typescript
Utils.parseJson(text: string): any;
Utils.toJson(data: any, pretty?: boolean): string;
Utils.md5(text: string): string;
Utils.sha1(text: string): string;
Utils.base64Encode(text: string): string;
Utils.base64Decode(text: string): string;
Utils.randomInt(min: number, max: number): number;
Utils.format(template: string, ...args: any[]): string;
```

### Example

```typescript
import { Utils } from 'rosettamc';

// JSON
const data = Utils.parseJson('{"name":"Steve"}');
const json = Utils.toJson({ players: ['Steve', 'Alex'] }, true);

// Hashing
const hash = Utils.md5('hello');
const sha = Utils.sha1('data');

// Encoding
const encoded = Utils.base64Encode('hello');
const decoded = Utils.base64Decode(encoded);

// Random
const random = Utils.randomInt(1, 100);

// Format string
const greeting = Utils.format('Hello, {0}! You are player #{1}', 'Steve', 42);
```

---

## Types

### Location

```typescript
interface Location {
  getX(): number;
  getY(): number;
  getZ(): number;
  getWorld(): WorldLike;
  getYaw(): number;
  getPitch(): number;
  distanceTo(other: Location): number;
  add(x: number, y: number, z: number): Location;
}
```

### Inventory

```typescript
interface Inventory {
  getSize(): number;
  getItem(slot: number): ItemStack | null;
  setItem(slot: number, item: ItemStack): void;
  addItem(item: ItemStack): boolean;
  removeItem(slot: number, count?: number): void;
  getAllItems(): ItemStack[];
  clear(): void;
  isEmpty(): boolean;
  hasRoomFor(item: ItemStack): boolean;
}
```

### EntityLike

```typescript
interface EntityLike {
  getName(): string;
  getType(): string;
  getUniqueId(): number;
  getLocation(): Location;
  teleport(loc: Location): boolean;
  kill(): boolean;
  remove(): boolean;
  isPlayer(): boolean;
  toPlayer(): PlayerLike | null;
  getHealth(): number;
  setHealth(hp: number): void;
  getMaxHealth(): number;
  hurt(damage: number): boolean;
  heal(amount: number): boolean;
  isOnGround(): boolean;
  isOnFire(): boolean;
  setOnFire(ticks: number): void;
  distanceTo(other: EntityLike): number;
}
```
