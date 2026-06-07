declare var api: any;
declare var server: any;
declare var Bukkit: any;
declare var Material: any;
declare var Location: any;
declare var ItemStack: any;
declare var GameMode: any;
declare var ChatColor: any;
declare var Java: any;

const _g = globalThis as any;

function initHooks() {
  if (typeof _g.__ros_hooks === 'undefined') {
    _g.__ros_hooks = { onEnable: [], onDisable: [] };
  }
}
initHooks();

function jarray(arr: any[]): any {
  if (typeof Java !== 'undefined' && Java.toArray) {
    const list = new Java.util.ArrayList();
    arr.forEach((v: any) => list.add(v));
    return list;
  }
  return arr;
}

function jstr(s: string): any {
  return s;
}

function wrapPlayer(p: any): any | null {
  if (!p) return null;
  return new BukkitPlayerWrapper(p);
}

class BukkitPlayerWrapper {
  private _p: any;

  constructor(p: any) { this._p = p; }

  getName(): string { return this._p.getName(); }
  getXuid(): string | null { return null; }
  getUUID(): string | null {
    try { return this._p.getUniqueId().toString(); } catch (e) { return null; }
  }
  isOP(): boolean { return this._p.isOp(); }
  sendMessage(msg: string): void { this._p.sendMessage(msg); }
  kick(reason?: string): void { this._p.kickPlayer(reason ?? ''); }
  teleport(loc: any): boolean {
    try { this._p.teleport(loc); return true; } catch (e) { return false; }
  }
  getHealth(): number { return this._p.getHealth(); }
  setHealth(hp: number): void { this._p.setHealth(hp); }
  getMaxHealth(): number { return this._p.getMaxHealth(); }
  getFoodLevel(): number { return this._p.getFoodLevel(); }
  setFoodLevel(v: number): void { this._p.setFoodLevel(v); }
  getSaturation(): number { return this._p.getSaturation(); }
  setSaturation(v: number): void { this._p.setSaturation(v); }
  getGameMode(): number { return this._p.getGameMode().ordinal(); }
  setGameMode(mode: number): void {
    const modes = GameMode.values();
    this._p.setGameMode(modes[mode] || modes[0]);
  }
  giveItem(item: any): boolean {
    const raw = item?._raw ?? item;
    this._p.getInventory().addItem(raw);
    return true;
  }
  getInventory(): any {
    return wrapBukkitInventory(this._p.getInventory());
  }
  getHand(): any {
    const item = this._p.getInventory().getItemInMainHand();
    return item ? new BukkitItemWrapper(item) : null;
  }
  getOffHand(): any {
    const item = this._p.getInventory().getItemInOffHand();
    return item ? new BukkitItemWrapper(item) : null;
  }
  getArmor(): any {
    return wrapBukkitInventory(this._p.getInventory());
  }
  getEnderChest(): any {
    return wrapBukkitInventory(this._p.getEnderChest());
  }
  clearInventory(): void { this._p.getInventory().clear(); }
  getLevel(): number { return this._p.getLevel(); }
  setLevel(v: number): void { this._p.setLevel(v); }
  getExp(): number { return this._p.getExp(); }
  setExp(v: number): void { this._p.setExp(v); }
  isOnline(): boolean { return this._p.isOnline(); }
  getPing(): number {
    if (this._p.getPing) return this._p.getPing();
    return 0;
  }
  getLocale(): string {
    if (this._p.getLocale) return this._p.getLocale();
    return 'en_US';
  }
  isSneaking(): boolean { return this._p.isSneaking(); }
  isSprinting(): boolean { return this._p.isSprinting(); }
  isSleeping(): boolean { return this._p.isSleeping(); }
  isFlying(): boolean { return this._p.isFlying(); }
  isCreative(): boolean { return this._p.getGameMode() === GameMode.CREATIVE; }
  isSurvival(): boolean { return this._p.getGameMode() === GameMode.SURVIVAL; }
  isSpectator(): boolean { return this._p.getGameMode() === GameMode.SPECTATOR; }
  isAdventure(): boolean { return this._p.getGameMode() === GameMode.ADVENTURE; }
  getWorld(): any {
    return wrapBukkitWorld(this._p.getWorld());
  }
  getLocation(): any {
    return this._p.getLocation();
  }
  getCompassTarget(): any {
    return this._p.getCompassTarget();
  }
  setCompassTarget(loc: any): void {
    this._p.setCompassTarget(loc);
  }
  get raw(): any { return this._p; }
}

class BukkitItemWrapper {
  private _item: any;

  constructor(item: any) { this._item = item; }

  getType(): string { return this._item.getType().name(); }
  setType(type: string): void {
    const mat = Material.matchMaterial(type);
    if (mat) this._item.setType(mat);
  }
  getAmount(): number { return this._item.getAmount(); }
  setAmount(n: number): void { this._item.setAmount(n); }
  getDisplayName(): string | null {
    if (this._item.getItemMeta && this._item.getItemMeta().hasDisplayName()) {
      return this._item.getItemMeta().getDisplayName();
    }
    return null;
  }
  setDisplayName(name: string): void {
    const meta = this._item.getItemMeta();
    meta.setDisplayName(name);
    this._item.setItemMeta(meta);
  }
  getLore(): string[] {
    const meta = this._item.getItemMeta();
    if (meta.hasLore()) {
      const lore = meta.getLore();
      const out: string[] = [];
      for (let i = 0; i < lore.size(); i++) out.push(lore.get(i));
      return out;
    }
    return [];
  }
  setLore(lines: string[]): void {
    const meta = this._item.getItemMeta();
    const lore = new (Java.type('java.util.ArrayList'))();
    lines.forEach((l: string) => lore.add(l));
    meta.setLore(lore);
    this._item.setItemMeta(meta);
  }
  getDamage(): number { return this._item.getDurability(); }
  setDamage(d: number): void { this._item.setDurability(d); }
  getMaxDamage(): number { return this._item.getType().getMaxDurability(); }
  isNull(): boolean { return this._item.getType().isAir(); }
  clone(): any { return new BukkitItemWrapper(this._item.clone()); }
  getNbt(): Record<string, any> | null { return null; }
  setNbt(nbt: Record<string, any>): void {}
  get raw(): any { return this._item; }
}

function wrapBukkitInventory(inv: any): any {
  if (!inv) return null;
  return {
    getSize: () => inv.getSize(),
    getItem: (slot: number) => {
      const i = inv.getItem(slot);
      return i ? new BukkitItemWrapper(i) : null;
    },
    setItem: (slot: number, item: any) => inv.setItem(slot, item._raw ?? item),
    addItem: (item: any) => {
      const left = inv.addItem(item._raw ?? item);
      return left.isEmpty();
    },
    removeItem: (slot: number, count?: number) => inv.setItem(slot, null),
    getAllItems: () => {
      const contents = inv.getContents();
      const out: any[] = [];
      for (let i = 0; i < contents.length; i++) {
        if (contents[i]) out.push(new BukkitItemWrapper(contents[i]));
      }
      return out;
    },
    clear: () => inv.clear(),
    isEmpty: () => {
      const contents = inv.getContents();
      for (let i = 0; i < contents.length; i++) {
        if (contents[i] && !contents[i].getType().isAir()) return false;
      }
      return true;
    },
    hasRoomFor: (item: any) => {
      const left = inv.addItem(item._raw ?? item);
      if (!left.isEmpty()) {
        inv.removeItem(left.values().toArray()[0]);
        return false;
      }
      return true;
    },
  };
}

function wrapBukkitWorld(w: any): any {
  if (!w) return null;
  return {
    getName: () => w.getName(),
    getTime: () => w.getTime(),
    setTime: (t: number) => w.setTime(t),
    getFullTime: () => w.getFullTime(),
    setFullTime: (t: number) => w.setFullTime(t),
    isThundering: () => w.isThundering(),
    setThundering: (v: boolean) => w.setThundering(v),
    hasStorm: () => w.hasStorm(),
    setStorm: (v: boolean) => w.setStorm(v),
    getDifficulty: () => w.getDifficulty().name(),
    setDifficulty: (d: string) => {
      try {
        const clazz = Java.type('org.bukkit.Difficulty');
        w.setDifficulty(clazz.valueOf(d));
      } catch (e) {}
    },
    getSpawnLocation: () => w.getSpawnLocation(),
    setSpawnLocation: (loc: any) => w.setSpawnLocation(loc),
    getEnvironment: () => w.getEnvironment().name(),
    getSeed: () => w.getSeed(),
    getMaxHeight: () => w.getMaxHeight(),
    getPlayers: () => {
      const players = w.getPlayers();
      const out: any[] = [];
      for (let i = 0; i < players.size(); i++) out.push(wrapPlayer(players.get(i)));
      return out;
    },
    getEntities: () => {
      const entities = w.getEntities();
      const out: any[] = [];
      for (let i = 0; i < entities.size(); i++) out.push(entities.get(i));
      return out;
    },
  };
}

const MCJS_EVENT_MAP: Record<string, string> = {
  'player.join': 'player.PlayerJoinEvent',
  'player.left': 'player.PlayerQuitEvent',
  'player.pre-join': 'player.PlayerPreLoginEvent',
  'player.chat': 'player.AsyncPlayerChatEvent',
  'player.command': 'player.PlayerCommandPreprocessEvent',
  'player.die': 'player.PlayerDeathEvent',
  'player.respawn': 'player.PlayerRespawnEvent',
  'player.destroy-block': 'block.BlockBreakEvent',
  'player.place-block': 'block.BlockPlaceEvent',
  'player.attack-entity': 'entity.EntityDamageByEntityEvent',
  'player.drop-item': 'player.PlayerDropItemEvent',
  'player.take-item': 'player.PlayerPickupItemEvent',
  'player.eat': 'player.PlayerItemConsumeEvent',
  'player.interact-entity': 'player.PlayerInteractEntityEvent',
  'player.inventory-change': 'inventory.InventoryClickEvent',
  'player.bed-enter': 'player.PlayerBedEnterEvent',
  'player.experience-add': 'player.PlayerExpChangeEvent',
  'block.interact': 'block.BlockBreakEvent',
  'block.explode': 'block.BlockExplodeEvent',
  'entity.die': 'entity.EntityDeathEvent',
  'entity.hurt': 'entity.EntityDamageEvent',
  'entity.explode': 'entity.ExplosionPrimeEvent',
  'server.tick': 'server.ServerTickEvent',
  'server.started': 'server.ServerLoadEvent',
};

export namespace Event {
  export function listen(event: string, handler: (ctx: any) => void): boolean {
    const mcjsEvent = MCJS_EVENT_MAP[event];
    if (!mcjsEvent) {
      api.logWarning(`[Rosetta] Unknown event: ${event}`);
      return false;
    }
    try {
      api.registerEvent(mcjsEvent, (ev: any) => {
        const ctx: any = {
          getPlayer: () => {
            try {
              if (ev.getPlayer) return wrapPlayer(ev.getPlayer());
              if (ev.getEntity && typeof (ev.getEntity() as any)?.getHealth === 'function') return wrapPlayer(ev.getEntity());
            } catch (e) {}
            return null;
          },
          getEntity: () => {
            try {
              if (ev.getEntity) {
                const e = ev.getEntity();
                if (e) return e;
              }
            } catch (e) {}
            return null;
          },
          getBlock: () => {
            try {
              if (ev.getBlock) return ev.getBlock();
              if (ev.getClickedBlock) return ev.getClickedBlock();
            } catch (e) {}
            return null;
          },
          getWorld: () => {
            try {
              if (ev.getBlock && ev.getBlock().getWorld) return wrapBukkitWorld(ev.getBlock().getWorld());
              if (ev.getEntity && ev.getEntity().getWorld) return wrapBukkitWorld(ev.getEntity().getWorld());
            } catch (e) {}
            return null;
          },
          setCancelled: (v: boolean) => {
            try { if (ev.setCancelled) ev.setCancelled(v); } catch (e) {}
          },
          isCancelled: () => {
            try { return ev.isCancelled ? ev.isCancelled() : false; } catch (e) { return false; }
          },
          get: (name: string) => {
            try { return ev[name] ? (typeof ev[name] === 'function' ? ev[name]() : ev[name]) : null; } catch (e) { return null; }
          },
        };
        handler(ctx);
      });
      return true;
    } catch (e) {
      api.logError(`[Rosetta] Failed to register event ${event}: ${e}`);
      return false;
    }
  }
}

export namespace Command {
  export function register(name: string, description: string, executor: (ctx: any) => number | void): boolean {
    try {
      api.registerCommand(name, description, '', (sender: any, args: string[]) => {
        const ctx: any = {
          sender: typeof (sender as any)?.getHealth === 'function' ? wrapPlayer(sender) : null,
          args: args,
          isPlayer: () => typeof (sender as any)?.getHealth === 'function',
          isConsole: () => typeof (sender as any)?.getHealth !== 'function',
          getPlayer: () => typeof (sender as any)?.getHealth === 'function' ? wrapPlayer(sender) : null,
          reply: (msg: string) => sender.sendMessage(msg),
        };
        executor(ctx);
        return true;
      });
      return true;
    } catch (e) {
      api.logError(`[Rosetta] Failed to register command /${name}: ${e}`);
      return false;
    }
  }
}

export namespace Player {
  export function get(name: string): any {
    const p = api.getPlayer(name);
    return wrapPlayer(p);
  }
  export function getExact(name: string): any {
    const p = api.getPlayerExact(name);
    return wrapPlayer(p);
  }
  export function getAll(): any[] {
    const players = api.getOnlinePlayers();
    const out: any[] = [];
    if (players) {
      if (players.toArray) {
        const arr = players.toArray();
        for (let i = 0; i < arr.length; i++) out.push(wrapPlayer(arr[i]));
      } else if (players.forEach) {
        players.forEach((p: any) => out.push(wrapPlayer(p)));
      } else if (Array.isArray(players)) {
        players.forEach((p: any) => out.push(wrapPlayer(p)));
      }
    }
    return out;
  }
  export function isOnline(name: string): boolean {
    return api.isPlayerOnline(name);
  }
  export function broadcast(message: string): void {
    api.broadcast(message);
  }
  export function sendMessage(player: any, message: string): void {
    if (player && player.sendMessage) player.sendMessage(message);
  }
  export function kick(player: any, reason?: string): void {
    if (player && player.kick) player.kick(reason ?? '');
  }
  export function teleport(player: any, loc: any): boolean {
    if (player && player.teleport) return player.teleport(loc);
    return false;
  }
  export function getHealth(player: any): number {
    return player?.getHealth ? player.getHealth() : 20;
  }
  export function setHealth(player: any, hp: number): void {
    if (player && player.setHealth) player.setHealth(hp);
  }
  export function getMaxHealth(player: any): number {
    return player?.getMaxHealth ? player.getMaxHealth() : 20;
  }
  export function getFoodLevel(player: any): number {
    return player?.getFoodLevel ? player.getFoodLevel() : 20;
  }
  export function setFoodLevel(player: any, v: number): void {
    if (player && player.setFoodLevel) player.setFoodLevel(v);
  }
  export function getSaturation(player: any): number {
    return player?.getSaturation ? player.getSaturation() : 5;
  }
  export function setSaturation(player: any, v: number): void {
    if (player && player.setSaturation) player.setSaturation(v);
  }
  export function getGameMode(player: any): number {
    return player?.getGameMode ? player.getGameMode() : 0;
  }
  export function setGameMode(player: any, mode: number): void {
    if (player && player.setGameMode) player.setGameMode(mode);
  }
  export function giveItem(player: any, item: any): boolean {
    if (player && player.giveItem) return player.giveItem(item);
    return false;
  }
  export function clearInventory(player: any): void {
    if (player && player.clearInventory) player.clearInventory();
  }
  export function getHand(player: any): any {
    return player?.getHand ? player.getHand() : null;
  }
  export function getOffHand(player: any): any {
    return player?.getOffHand ? player.getOffHand() : null;
  }
  export function getLevel(player: any): number {
    return player?.getLevel ? player.getLevel() : 0;
  }
  export function setLevel(player: any, v: number): void {
    if (player && player.setLevel) player.setLevel(v);
  }
  export function getExp(player: any): number {
    return player?.getExp ? player.getExp() : 0;
  }
  export function setExp(player: any, v: number): void {
    if (player && player.setExp) player.setExp(v);
  }
  export function getPing(player: any): number {
    return player?.getPing ? player.getPing() : 0;
  }
  export function getLocale(player: any): string {
    return player?.getLocale ? player.getLocale() : 'en_US';
  }
  export function isSneaking(player: any): boolean {
    return player?.isSneaking ? player.isSneaking() : false;
  }
  export function isSprinting(player: any): boolean {
    return player?.isSprinting ? player.isSprinting() : false;
  }
  export function isSleeping(player: any): boolean {
    return player?.isSleeping ? player.isSleeping() : false;
  }
  export function isFlying(player: any): boolean {
    return player?.isFlying ? player.isFlying() : false;
  }
  export function isCreative(player: any): boolean {
    return player?.isCreative ? player.isCreative() : false;
  }
  export function isSurvival(player: any): boolean {
    return player?.isSurvival ? player.isSurvival() : false;
  }
  export function isSpectator(player: any): boolean {
    return player?.isSpectator ? player.isSpectator() : false;
  }
  export function isAdventure(player: any): boolean {
    return player?.isAdventure ? player.isAdventure() : false;
  }
  export function isOP(player: any): boolean {
    return player?.isOP ? player.isOP() : false;
  }
  export function setCompassTarget(player: any, loc: any): void {
    if (player && player.setCompassTarget) player.setCompassTarget(loc);
  }
  export function getCompassTarget(player: any): any {
    return player?.getCompassTarget ? player.getCompassTarget() : null;
  }
}

export namespace Item {
  export function create(type: string, amount: number = 1): any {
    const mat = Material.matchMaterial(type);
    if (!mat) return null;
    const item = new ItemStack(mat, amount);
    return new BukkitItemWrapper(item);
  }
  export function getType(item: any): string {
    return item?.getType ? item.getType() : '';
  }
  export function setType(item: any, type: string): void {
    if (item && item.setType) item.setType(type);
  }
  export function getAmount(item: any): number {
    return item?.getAmount ? item.getAmount() : 1;
  }
  export function setAmount(item: any, n: number): void {
    if (item && item.setAmount) item.setAmount(n);
  }
  export function getDisplayName(item: any): string | null {
    return item?.getDisplayName ? item.getDisplayName() : null;
  }
  export function setDisplayName(item: any, name: string): void {
    if (item && item.setDisplayName) item.setDisplayName(name);
  }
  export function getLore(item: any): string[] {
    return item?.getLore ? item.getLore() : [];
  }
  export function setLore(item: any, lines: string[]): void {
    if (item && item.setLore) item.setLore(lines);
  }
  export function getDamage(item: any): number {
    return item?.getDamage ? item.getDamage() : 0;
  }
  export function setDamage(item: any, d: number): void {
    if (item && item.setDamage) item.setDamage(d);
  }
}

export namespace Block {
  export function get(world: any, x: number, y: number, z: number): any {
    if (world && world.getBlockAt) return world.getBlockAt(x, y, z);
    return null;
  }
  export function set(world: any, x: number, y: number, z: number, type: string): void {
    if (!world) return;
    const block = world.getBlockAt(x, y, z);
    const mat = Material.matchMaterial(type);
    if (mat) block.setType(mat);
  }
  export function getType(block: any): string {
    return block?.getType ? block.getType().name() : '';
  }
  export function breakBlock(block: any, drop?: boolean): void {
    if (block) block.breakNaturally();
  }
  export function getNbt(block: any): Record<string, any> | null {
    return null;
  }
}

export namespace World {
  export function get(name: string): any {
    const w = api.getWorld(name);
    return wrapBukkitWorld(w);
  }
  export function getAll(): any[] {
    const worlds = api.getWorlds();
    const out: any[] = [];
    if (worlds) {
      for (let i = 0; i < worlds.size(); i++) out.push(wrapBukkitWorld(worlds.get(i)));
    }
    return out;
  }
  export function getTime(world: any): number {
    return world?.getTime ? world.getTime() : 0;
  }
  export function setTime(world: any, t: number): void {
    if (world && world.setTime) world.setTime(t);
  }
  export function getWeather(world: any): number {
    if (!world) return 0;
    if (world.hasStorm()) return 1;
    return 0;
  }
  export function setWeather(world: any, w: number): void {
    if (!world) return;
    if (w === 1) { world.setStorm(true); world.setThundering(true); }
    else { world.setStorm(false); world.setThundering(false); }
  }
  export function isThundering(world: any): boolean {
    return world?.isThundering ? world.isThundering() : false;
  }
  export function setThundering(world: any, v: boolean): void {
    if (world && world.setThundering) world.setThundering(v);
  }
  export function hasStorm(world: any): boolean {
    return world?.hasStorm ? world.hasStorm() : false;
  }
  export function setStorm(world: any, v: boolean): void {
    if (world && world.setStorm) world.setStorm(v);
  }
  export function getDifficulty(world: any): string {
    return world?.getDifficulty ? world.getDifficulty() : 'NORMAL';
  }
  export function setDifficulty(world: any, d: string): void {
    if (world && world.setDifficulty) world.setDifficulty(d);
  }
  export function getSpawnLocation(world: any): any {
    return world?.getSpawnLocation ? world.getSpawnLocation() : null;
  }
  export function setSpawnLocation(world: any, loc: any): void {
    if (world && world.setSpawnLocation) world.setSpawnLocation(loc);
  }
  export function getPlayers(world: any): any[] {
    return world?.getPlayers ? world.getPlayers() : [];
  }
  export function createExplosion(world: any, loc: any, power: number): void {
    if (loc && world) world.createExplosion(loc, power);
  }
  export function strikeLightning(world: any, loc: any): void {
    if (loc && world) world.strikeLightning(loc);
  }
}

export namespace Server {
  export function broadcast(message: string): void {
    api.broadcast(message);
  }
  export function executeCommand(cmd: string): boolean {
    api.executeCommand(cmd);
    return true;
  }
  export function getOnlinePlayers(): any[] {
    return Player.getAll();
  }
  export function getMaxPlayers(): number {
    return api.getMaxPlayers ? api.getMaxPlayers() : Bukkit.getMaxPlayers();
  }
  export function getMotd(): string {
    return api.getMotd ? api.getMotd() : '';
  }
  export function getVersion(): string {
    return api.getServerVersion ? api.getServerVersion() : Bukkit.getVersion();
  }
  export function getWorld(name: string): any {
    const w = api.getWorld(name);
    return wrapBukkitWorld(w);
  }
  export function getWorlds(): any[] {
    return World.getAll();
  }
  export function setMotd(motd: string): void {
  }
  export function getTime(): number {
    return 0;
  }
  export function setTime(t: number): void {
  }
  export function onEnable(callback: () => void): void {
    _g.__ros_hooks.onEnable.push(callback);
  }
  export function onDisable(callback: () => void): void {
    _g.__ros_hooks.onDisable.push(callback);
  }
  export function getPluginName(): string {
    try {
      if (typeof pluginInfo !== 'undefined') return pluginInfo.name || 'RosettaPlugin';
    } catch (e) {}
    return 'RosettaPlugin';
  }
  export function getPluginVersion(): string {
    try {
      if (typeof pluginInfo !== 'undefined') return pluginInfo.version || '0.1.0';
    } catch (e) {}
    return '0.1.0';
  }
}

export namespace Scheduler {
  export function delay(ticks: number, callback: () => void): any {
    const task = api.runTaskLater(ticks, callback);
    return { cancel: () => api.cancelTask(task), isCancelled: () => false };
  }
  export function interval(ticks: number, callback: () => void): any {
    const task = api.runTaskTimer(ticks, ticks, callback);
    return { cancel: () => api.cancelTask(task), isCancelled: () => false };
  }
  export function run(callback: () => void): any {
    const task = api.runTask(callback);
    return { cancel: () => api.cancelTask(task), isCancelled: () => false };
  }
  export function runAsync(callback: () => void): any {
    const task = api.runTaskAsync(callback);
    return { cancel: () => api.cancelTask(task), isCancelled: () => false };
  }
  export function cancel(task: any): void {
    if (task && task.cancel) task.cancel();
  }
}

export namespace GUI {
  export function createSimple(title: string, content: string): any {
    const gui = api.createGUI(title, 3);
    const buttons: { text: string }[] = [];
    return {
      setTitle: (t: string) => { /* inventory title set during creation */ return gui; },
      setContent: (c: string) => gui,
      addButton: (text: string, image?: string) => {
        const item = api.createItemStack(Material.PAPER);
        api.setItemDisplayName(item, text);
        const slot = buttons.length;
        gui.setItem(slot, item);
        buttons.push({ text });
        return gui;
      },
      show: (player: any, cb: (p: any, idx: number) => void) => {
        const raw = player?.raw ?? player;
        gui.onClick((event: any) => {
          const slot = event.getSlot();
          if (slot >= 0 && slot < buttons.length) {
            cb(wrapPlayer(raw), slot);
          }
        });
        gui.open(raw);
      },
    };
  }
  export function createCustom(title: string): any {
    return {
      setTitle: () => {},
      addLabel: () => {},
      addInput: () => {},
      addSwitch: () => {},
      addDropdown: () => {},
      addSlider: () => {},
      addStepSlider: () => {},
      show: () => api.logWarning('[Rosetta] CustomForm not fully supported on MC-JS'),
    };
  }
}

export namespace Database {
  export function open(path: string): any {
    return {
      get: (key: string) => null,
      set: (key: string, value: string) => false,
      'delete': (key: string) => false,
      del: (key: string) => false,
      listKeys: () => [],
      close: () => {},
    };
  }
}

export namespace File {
  export function read(p: string): string | null {
    try {
      if (api.loadTextFile) return api.loadTextFile(p);
      if (api.loadJsonFile) return api.loadJsonFile(p);
    } catch (e) {}
    return null;
  }
  export function write(p: string, content: string): boolean {
    try {
      if (api.saveTextFile) { api.saveTextFile(p, content); return true; }
    } catch (e) {}
    return false;
  }
  export function append(p: string, content: string): boolean {
    const existing = read(p) || '';
    return write(p, existing + content);
  }
  export function exists(p: string): boolean {
    try {
      if (api.textFileExists) return api.textFileExists(p);
      if (api.yamlFileExists) return api.yamlFileExists(p);
    } catch (e) {}
    return false;
  }
  export function remove(p: string): boolean {
    try {
      if (api['deleteTextFile']) { api['deleteTextFile'](p); return true; }
    } catch (e) {}
    return false;
  }
  export function isDirectory(p: string): boolean {
    return false;
  }
  export function list(p: string): string[] {
    return [];
  }
  export function createDirectory(p: string): boolean {
    return false;
  }
}

export namespace Network {
  export function httpGet(url: string): string | null {
    try {
      return api.httpGet(url);
    } catch (e) {
      return null;
    }
  }
  export function httpPost(url: string, data: string): string | null {
    try {
      return api.httpPost(url, data);
    } catch (e) {
      return null;
    }
  }
  export function httpGetAsync(url: string, callback: (data: string | null, err: string | null) => void): void {
    try {
      const result = api.httpGet(url);
      callback(result, null);
    } catch (e: any) {
      callback(null, String(e));
    }
  }
  export function httpPostAsync(url: string, data: string, callback: (data: string | null, err: string | null) => void): void {
    try {
      const result = api.httpPost(url, data);
      callback(result, null);
    } catch (e: any) {
      callback(null, String(e));
    }
  }
}

export namespace Logger {
  export function info(...args: any[]): void {
    api.logInfo(args.map(String).join(' '));
  }
  export function warn(...args: any[]): void {
    api.logWarning(args.map(String).join(' '));
  }
  export function error(...args: any[]): void {
    api.logError(args.map(String).join(' '));
  }
  export function debug(...args: any[]): void {
    api.logInfo('[DEBUG] ' + args.map(String).join(' '));
  }
  export function setTitle(title: string): void {
  }
}

export namespace Color {
  export function translate(text: string): string {
    return api.colorize(text);
  }
  export function strip(text: string): string {
    return api.stripColor(text);
  }
}

export namespace Utils {
  export function parseJson(text: string): any {
    return JSON.parse(text);
  }
  export function toJson(data: any, pretty?: boolean): string {
    return JSON.stringify(data, null, pretty ? 2 : undefined);
  }
  export function md5(text: string): string {
    return api.md5 ? api.md5(text) : '';
  }
  export function sha1(text: string): string {
    return api.sha256 ? api.sha256(text) : '';
  }
  export function base64Encode(text: string): string {
    return api.base64Encode ? api.base64Encode(text) : '';
  }
  export function base64Decode(text: string): string {
    return api.base64Decode ? api.base64Decode(text) : '';
  }
  export function randomInt(min: number, max: number): number {
    return api.randomInt ? api.randomInt(min, max) : Math.floor(Math.random() * (max - min + 1)) + min;
  }
  export function format(template: string, ...args: any[]): string {
    return api.format ? api.format(template, ...args) : template.replace(/{(\d+)}/g, (m, i) => String(args[i] ?? m));
  }
}

export {
  BukkitPlayerWrapper as PlayerClass,
  BukkitItemWrapper as ItemClass,
};
