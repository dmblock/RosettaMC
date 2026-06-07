type Listener = (...args: any[]) => boolean | void;

const _g = globalThis as any;

function initHooks() {
  if (typeof _g.__ros_hooks === 'undefined') {
    _g.__ros_hooks = { onEnable: [], onDisable: [] };
  }
}
initHooks();

function ensurePlayer(p: any): any {
  return p;
}

function pl(p: any): WrappedLsePlayer | null {
  return p ? new WrappedLsePlayer(ensurePlayer(p)) : null;
}

function locToPos(loc: any): any {
  if (!loc) return null;
  const w = loc.getWorld ? loc.getWorld() : null;
  const dim = w ? (w.getName ? (w.getName() === 'world_nether' ? 1 : w.getName() === 'the_end' ? 2 : 0) : 0) : 0;
  if (typeof loc.getX === 'function') {
    return { x: loc.getX(), y: loc.getY(), z: loc.getZ(), dim, dimId: dim };
  }
  return loc;
}

class WrappedLsePlayer {
  private _p: any;

  constructor(p: any) { this._p = p; }

  getName(): string { return this._p.name ?? this._p.realName ?? ''; }
  getXuid(): string | null { return this._p.xuid ?? null; }
  getUUID(): string | null { return this._p.uuid ?? null; }
  isOP(): boolean { return this._p.isOP ? this._p.isOP() : false; }
  sendMessage(msg: string): void { this._p.tell(msg); }
  kick(reason?: string): void { this._p.kick(reason); }
  teleport(loc: any): boolean { return this._p.teleport(locToPos(loc) ?? loc); }
  getHealth(): number { return this._p.health ?? 20; }
  setHealth(hp: number): void { this._p.setHealth(hp); }
  getMaxHealth(): number { return this._p.maxHealth ?? 20; }
  getFoodLevel(): number { return 20; }
  setFoodLevel(v: number): void {}
  getSaturation(): number { return 5; }
  setSaturation(v: number): void {}
  getGameMode(): number { return this._p.gameMode ?? 0; }
  setGameMode(mode: number): void { this._p.setGameMode(mode); }
  giveItem(item: any): boolean { return this._p.giveItem(item._raw ?? item); }
  getInventory(): any {
    return wrapContainer(this._p.getInventory());
  }
  getHand(): any {
    const h = this._p.getHand();
    return h ? new WrappedLseItem(h) : null;
  }
  getOffHand(): any {
    const h = this._p.getOffHand();
    return h ? new WrappedLseItem(h) : null;
  }
  getArmor(): any { return wrapContainer(this._p.getArmor()); }
  getEnderChest(): any { return wrapContainer(this._p.getEnderChest()); }
  clearInventory(): void { this._p.clearItem(); }
  getLevel(): number { return this._p.getLevel(); }
  setLevel(v: number): void { this._p.setLevel(v); }
  getExp(): number { return this._p.getCurrentExperience(); }
  setExp(v: number): void { this._p.setCurrentExperience(v); }
  isOnline(): boolean { return true; }
  getPing(): number {
    const d = this._p.getDevice();
    return d ? d.avgPing : 0;
  }
  getLocale(): string { return this._p.langCode ?? 'en_US'; }
  isSneaking(): boolean { return this._p.isSneaking ?? false; }
  isSprinting(): boolean { return this._p.isSprinting?.() ?? false; }
  isSleeping(): boolean { return this._p.isSleeping ?? false; }
  isFlying(): boolean { return this._p.isFlying ?? false; }
  isCreative(): boolean { return this._p.isCreative ?? false; }
  isSurvival(): boolean { return this._p.isSurvival ?? false; }
  isSpectator(): boolean { return this._p.isSpectator ?? false; }
  isAdventure(): boolean { return this._p.isAdventure ?? false; }
  getWorld(): any { return { getName: () => 'world' }; }
  getLocation(): any {
    const p = this._p.pos;
    return { getX: () => p.x, getY: () => p.y, getZ: () => p.z, getWorld: () => null, getYaw: () => 0, getPitch: () => 0, distanceTo: () => 0, add: () => null };
  }
  getCompassTarget(): any { return null; }
  setCompassTarget(loc: any): void {}
  get raw(): any { return this._p; }
}

class WrappedLseItem {
  private _item: any;

  constructor(item: any) { this._item = item; }

  getType(): string { return this._item.type ?? this._item.name ?? ''; }
  setType(type: string): void { /* LSE items are immutable in type */ }
  getAmount(): number { return this._item.count ?? 1; }
  setAmount(n: number): void { this._item.count = n; }
  getDisplayName(): string | null { return null; }
  setDisplayName(name: string): void { this._item.setDisplayName(name); }
  getLore(): string[] { return this._item.lore ?? []; }
  setLore(lines: string[]): void { this._item.setLore(lines); }
  getDamage(): number { return this._item.damage ?? 0; }
  setDamage(d: number): void { this._item.setDamage(d); }
  getMaxDamage(): number { return this._item.maxDamage ?? 0; }
  isNull(): boolean { return this._item.isNull ? this._item.isNull() : false; }
  clone(): any { return new WrappedLseItem(this._item.clone()); }
  getNbt(): Record<string, any> | null {
    const n = this._item.getNbt();
    return n ? n.toObject() : null;
  }
  setNbt(nbt: Record<string, any>): void {
    const n = this._item.getNbt();
    if (n) Object.entries(nbt).forEach(([k, v]) => n.setString(k, String(v)));
  }
  get raw(): any { return this._item; }
}

function wrapContainer(c: any): any {
  if (!c) return null;
  return {
    getSize: () => c.size ?? 0,
    getItem: (slot: number) => { const i = c.getItem(slot); return i ? new WrappedLseItem(i) : null; },
    setItem: (slot: number, item: any) => c.setItem(slot, item._raw ?? item),
    addItem: (item: any) => { c.addItem(item._raw ?? item); return true; },
    removeItem: (slot: number, count?: number) => c.removeItem(slot, count),
    getAllItems: () => (c.getAllItems() ?? []).map((i: any) => new WrappedLseItem(i)),
    clear: () => c.removeAllItems(),
    isEmpty: () => c.isEmpty(),
    hasRoomFor: (item: any) => c.hasRoomFor(item._raw ?? item),
  };
}

const LSE_EVENT_MAP: Record<string, string> = {
  'player.join': 'onJoin',
  'player.left': 'onLeft',
  'player.pre-join': 'onPreJoin',
  'player.chat': 'onChat',
  'player.command': 'onPlayerCmd',
  'player.die': 'onPlayerDie',
  'player.respawn': 'onRespawn',
  'player.destroy-block': 'onDestroyBlock',
  'player.place-block': 'onPlaceBlock',
  'player.attack-entity': 'onAttackEntity',
  'player.attack-block': 'onAttackBlock',
  'player.use-item': 'onUseItem',
  'player.use-item-on': 'onUseItemOn',
  'player.drop-item': 'onDropItem',
  'player.take-item': 'onTakeItem',
  'player.eat': 'onEat',
  'player.ate': 'onAte',
  'player.interact-entity': 'onPlayerInteractEntity',
  'player.jump': 'onJump',
  'player.sneak': 'onSneak',
  'player.swing': 'onPlayerSwing',
  'player.inventory-change': 'onInventoryChange',
  'player.open-container': 'onOpenContainer',
  'player.close-container': 'onCloseContainer',
  'player.effect-added': 'onEffectAdded',
  'player.effect-removed': 'onEffectRemoved',
  'player.change-dim': 'onChangeDim',
  'player.change-sprint': 'onChangeSprinting',
  'player.set-armor': 'onSetArmor',
  'player.bed-enter': 'onBedEnter',
  'player.experience-add': 'onExperienceAdd',
  'player.open-inventory': 'onOpenInventory',
  'player.open-container-screen': 'onOpenContainerScreen',
  'player.consume-totem': 'onConsumeTotem',
  'player.pull-fishing-hook': 'onPlayerPullFishingHook',
  'player.start-destroy-block': 'onStartDestroyBlock',
  'player.use-respawn-anchor': 'onUseRespawnAnchor',
  'block.interact': 'onBlockInteracted',
  'block.change': 'onBlockChanged',
  'block.explode': 'onBlockExplode',
  'block.exploded': 'onBlockExploded',
  'block.fire-spread': 'onFireSpread',
  'block.container-change': 'onContainerChange',
  'block.dispense': 'onDispenseItem',
  'block.projectile-hit': 'onProjectileHitBlock',
  'block.redstone-update': 'onRedStoneUpdate',
  'block.hopper-search': 'onHopperSearchItem',
  'block.hopper-push': 'onHopperPushOut',
  'block.piston-try-push': 'onPistonTryPush',
  'block.piston-push': 'onPistonPush',
  'block.farmland-decay': 'onFarmLandDecay',
  'block.use-frame': 'onUseFrameBlock',
  'block.liquid-flow': 'onLiquidFlow',
  'block.cmd-execute': 'onCmdBlockExecute',
  'entity.die': 'onMobDie',
  'entity.hurt': 'onMobHurt',
  'entity.explode': 'onEntityExplode',
  'entity.projectile-hit': 'onProjectileHitEntity',
  'entity.ride': 'onRide',
  'entity.spawn-projectile': 'onSpawnProjectile',
  'entity.projectile-created': 'onProjectileCreated',
  'entity.transform': 'onEntityTransformation',
  'entity.try-spawn': 'onMobTrySpawn',
  'entity.spawned': 'onMobSpawned',
  'entity.enderman-take-block': 'onEndermanTakeBlock',
  'entity.step-pressure-plate': 'onStepOnPressurePlate',
  'entity.change-armor-stand': 'onChangeArmorStand',
  'entity.wither-destroy': 'onWitherBossDestroy',
  'entity.portal-spawn-pig': 'onPortalTrySpawnPigZombie',
  'entity.npc-cmd': 'onNpcCmd',
  'server.tick': 'onTick',
  'server.started': 'onServerStarted',
  'server.console-cmd': 'onConsoleCmd',
  'server.score-changed': 'onScoreChanged',
};

export namespace Event {
  export function listen(event: string, handler: (ctx: any) => void): boolean {
    const lseName = LSE_EVENT_MAP[event];
    if (!lseName) {
      log(`[Rosetta] Unknown event: ${event}`);
      return false;
    }
    return mc.listen(lseName, (...args: any[]) => {
      const ctx: any = {};
      const first = args[0];
      if (first && typeof first === 'object') {
        if (first.name !== undefined || first.realName !== undefined || first.xuid !== undefined) {
          ctx.getPlayer = () => pl(first);
          ctx.getEntity = () => null;
        } else if (first.type !== undefined && first.id !== undefined) {
          ctx.getEntity = () => first;
          ctx.getPlayer = () => null;
        } else if (first.name !== undefined && first.pos !== undefined && first.id === undefined) {
          ctx.getBlock = () => first;
          ctx.getPlayer = () => args[1] ? pl(args[1]) : null;
        } else {
          ctx.getPlayer = () => null;
          ctx.getEntity = () => null;
        }
      } else {
        ctx.getPlayer = () => null;
        ctx.getEntity = () => null;
      }
      ctx.getBlock = () => null;
      ctx.getWorld = () => null;
      ctx.setCancelled = (v: boolean) => { if (v === false && typeof args[args.length - 1] === 'function') return; };
      ctx.isCancelled = () => false;
      ctx.get = (name: string) => null;
      ctx.args = args;
      handler(ctx);
    });
  }
}

export namespace Command {
  export function register(name: string, description: string, executor: (ctx: any) => number | void): boolean {
    try {
      const cmd = mc.newCommand(name, description, PermType.Any);
      cmd.setCallback((_cmd: any, _origin: any, output: any, results: any) => {
        const ctx: any = {
          sender: _origin.getPlayer() ? pl(_origin.getPlayer()) : null,
          args: Object.values(results || {}).filter((v: any) => typeof v !== 'object').map(String),
          isPlayer: () => !!_origin.getPlayer(),
          isConsole: () => !_origin.getPlayer(),
          getPlayer: () => pl(_origin.getPlayer()),
          reply: (msg: string) => {
            const p = _origin.getPlayer();
            if (p) p.tell(msg);
            else output.success(msg);
          },
        };
        executor(ctx);
      });
      cmd.setup();
      return true;
    } catch (e) {
      log(`[Rosetta] Failed to register command /${name}: ${e}`);
      return false;
    }
  }
}

export namespace Player {
  export function get(name: string): any {
    const p = mc.getPlayer(name);
    return pl(p);
  }
  export function getExact(name: string): any {
    const p = mc.getPlayer(name);
    return pl(p);
  }
  export function getAll(): any[] {
    return (mc.getOnlinePlayers() || []).map((p: any) => pl(p));
  }
  export function isOnline(name: string): boolean {
    return !!mc.getPlayer(name);
  }
  export function broadcast(message: string): void {
    mc.broadcast(message);
  }
  export function sendMessage(player: any, message: string): void {
    if (player && player.sendMessage) player.sendMessage(message);
    else if (player && player.tell) player.tell(message);
  }
  export function kick(player: any, reason?: string): void {
    if (player && player.kick) player.kick(reason);
  }
  export function teleport(player: any, loc: any): boolean {
    if (player && player.teleport) return player.teleport(locToPos(loc) ?? loc);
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
    return 20;
  }
  export function setFoodLevel(player: any, v: number): void {
  }
  export function getSaturation(player: any): number {
    return 5;
  }
  export function setSaturation(player: any, v: number): void {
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
  }
  export function getCompassTarget(player: any): any {
    return null;
  }
}

export namespace Item {
  export function create(type: string, amount: number = 1): any {
    const item = mc.newItem(type, amount);
    return item ? new WrappedLseItem(item) : null;
  }
  export function getType(item: any): string {
    return item?.getType ? item.getType() : '';
  }
  export function setType(item: any, type: string): void {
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
    const pos = mc.newIntPos(x, y, z, 0);
    return mc.getBlock(pos);
  }
  export function set(world: any, x: number, y: number, z: number, type: string): void {
    const pos = mc.newIntPos(x, y, z, 0);
    mc.setBlock(pos, type);
  }
  export function getType(block: any): string {
    return block?.name ?? block?.type ?? '';
  }
  export function breakBlock(block: any, drop?: boolean): void {
    if (block && block.destroyBlock) block.destroyBlock(drop);
  }
  export function getNbt(block: any): Record<string, any> | null {
    if (block && block.getNbt) {
      const n = block.getNbt();
      return n ? n.toObject() : null;
    }
    return null;
  }
}

export namespace World {
  export function get(name: string): any {
    return null;
  }
  export function getAll(): any[] {
    return [];
  }
  export function getTime(world: any): number {
    return mc.getTime();
  }
  export function setTime(world: any, t: number): void {
    mc.setTime(t);
  }
  export function getWeather(world: any): number {
    return mc.getWeather();
  }
  export function setWeather(world: any, w: number): void {
    mc.setWeather(w);
  }
  export function isThundering(world: any): boolean {
    return mc.getWeather() === 1;
  }
  export function setThundering(world: any, v: boolean): void {
  }
  export function hasStorm(world: any): boolean {
    return mc.getWeather() === 1;
  }
  export function setStorm(world: any, v: boolean): void {
  }
  export function getDifficulty(world: any): string {
    return 'NORMAL';
  }
  export function setDifficulty(world: any, d: string): void {
  }
  export function getSpawnLocation(world: any): any {
    return null;
  }
  export function setSpawnLocation(world: any, loc: any): void {
  }
  export function getPlayers(world: any): any[] {
    return Player.getAll();
  }
  export function createExplosion(world: any, loc: any, power: number): void {
    const p = loc ? { x: loc.getX?.() ?? 0, y: loc.getY?.() ?? 0, z: loc.getZ?.() ?? 0, dim: 0, dimId: 0 } : { x: 0, y: 0, z: 0, dim: 0, dimId: 0 };
    mc.explode(p, power, true, false);
  }
  export function strikeLightning(world: any, loc: any): void {
  }
}

export namespace Server {
  export function broadcast(message: string): void {
    mc.broadcast(message);
  }
  export function executeCommand(cmd: string): boolean {
    return mc.runcmd(cmd);
  }
  export function getOnlinePlayers(): any[] {
    return Player.getAll();
  }
  export function getMaxPlayers(): number {
    return 20;
  }
  export function getMotd(): string {
    return 'Minecraft Server';
  }
  export function getVersion(): string {
    return mc.getBDSVersion ? mc.getBDSVersion() : 'unknown';
  }
  export function getWorld(name: string): any {
    return null;
  }
  export function getWorlds(): any[] {
    return [];
  }
  export function setMotd(motd: string): void {
    if (mc.setMotd) mc.setMotd(motd);
  }
  export function getTime(): number {
    return mc.getTime();
  }
  export function setTime(t: number): void {
    mc.setTime(t);
  }
  export function onEnable(callback: () => void): void {
    _g.__ros_hooks.onEnable.push(callback);
  }
  export function onDisable(callback: () => void): void {
    _g.__ros_hooks.onDisable.push(callback);
  }
  export function getPluginName(): string {
    return 'RosettaPlugin';
  }
  export function getPluginVersion(): string {
    return '0.1.0';
  }
}

export namespace Scheduler {
  export function delay(ticks: number, callback: () => void): any {
    const id = setTimeout(callback, ticks * 50);
    return { cancel: () => clearTimeout(id), isCancelled: () => false };
  }
  export function interval(ticks: number, callback: () => void): any {
    const id = setInterval(callback, ticks * 50);
    return { cancel: () => clearInterval(id), isCancelled: () => false };
  }
  export function run(callback: () => void): any {
    return delay(1, callback);
  }
  export function runAsync(callback: () => void): any {
    return delay(1, callback);
  }
  export function cancel(task: any): void {
    if (task && task.cancel) task.cancel();
  }
}

export namespace GUI {
  export function createSimple(title: string, content: string): any {
    const form = mc.newSimpleForm();
    form.setTitle(title);
    form.setContent(content);
    let buttons: { text: string; image?: string }[] = [];
    const origAddButton = form.addButton.bind(form);
    form.addButton = (text: string, image?: string) => {
      buttons.push({ text, image });
      origAddButton(text, image);
      return form;
    };
    return {
      setTitle: (t: string) => { form.setTitle(t); return form; },
      setContent: (c: string) => { form.setContent(c); return form; },
      addButton: (text: string, image?: string) => {
        buttons.push({ text, image });
        origAddButton(text, image);
        return form;
      },
      show: (player: any, cb: (p: any, idx: number) => void) => {
        const raw = player?.raw ?? player;
        raw.sendSimpleForm(form, (p: any, idx: number) => cb(pl(p), idx));
      },
    };
  }
  export function createCustom(title: string): any {
    const form = mc.newCustomForm();
    form.setTitle(title);
    let fields: any[] = [];
    return {
      setTitle: (t: string) => { form.setTitle(t); return form; },
      addLabel: (text: string) => { form.addLabel(text); return form; },
      addInput: (title: string, placeholder?: string, defaultValue?: string) => {
        form.addInput(title, placeholder, defaultValue);
        return form;
      },
      addSwitch: (title: string, defaultValue?: boolean) => {
        form.addSwitch(title, defaultValue);
        return form;
      },
      addDropdown: (title: string, options: string[], defaultIndex?: number) => {
        form.addDropdown(title, options, defaultIndex);
        return form;
      },
      addSlider: (title: string, min: number, max: number, step?: number, defaultVal?: number) => {
        form.addSlider(title, min, max, step, defaultVal);
        return form;
      },
      addStepSlider: (title: string, steps: string[], defaultIndex?: number) => {
        form.addStepSlider(title, steps, defaultIndex);
        return form;
      },
      show: (player: any, cb: (p: any, results: any) => void) => {
        const raw = player?.raw ?? player;
        raw.sendCustomForm(form, (p: any, r: any) => cb(pl(p), r));
      },
    };
  }
}

export namespace Database {
  export function open(path: string): any {
    const db = (typeof data !== 'undefined' && (data as any).openDB) ? (data as any).openDB(path) : null;
    if (!db) {
      return {
        get: () => null,
        set: () => false,
        'delete': () => false,
        del: () => false,
        listKeys: () => [],
        close: () => {},
      };
    }
    return {
      get: (key: string) => db.get(key),
      set: (key: string, value: string) => db.set(key, value),
      'delete': (key: string) => db.del(key),
      del: (key: string) => db.del(key),
      listKeys: () => db.listKey ? db.listKey() : [],
      close: () => db.close(),
    };
  }
}

export namespace File {
  export function read(p: string): string | null {
    if (typeof file !== 'undefined' && file.readFrom) return file.readFrom(p);
    return null;
  }
  export function write(p: string, content: string): boolean {
    if (typeof file !== 'undefined' && file.writeTo) return file.writeTo(p, content);
    return false;
  }
  export function append(p: string, content: string): boolean {
    if (typeof file !== 'undefined' && file.writeLine) return file.writeLine(p, content);
    return false;
  }
  export function exists(p: string): boolean {
    if (typeof file !== 'undefined' && file.exists) return file.exists(p);
    return false;
  }
  export function remove(p: string): boolean {
    if (typeof file !== 'undefined' && (file as any)['delete']) return (file as any)['delete'](p);
    return false;
  }
  export function isDirectory(p: string): boolean {
    if (typeof file !== 'undefined' && file.checkIsDir) return file.checkIsDir(p);
    return false;
  }
  export function list(p: string): string[] {
    if (typeof file !== 'undefined' && file.getFilesList) return file.getFilesList(p);
    return [];
  }
  export function createDirectory(p: string): boolean {
    if (typeof file !== 'undefined' && file.createDir) return file.createDir(p);
    return false;
  }
}

export namespace Network {
  export function httpGet(url: string): string | null {
    let result: string | null = null;
    if (typeof network !== 'undefined' && network.httpGet) {
      network.httpGet(url, (resp: string, err: string) => {
        if (!err) result = resp;
      });
    }
    return result;
  }
  export function httpPost(url: string, data: string): string | null {
    let result: string | null = null;
    if (typeof network !== 'undefined' && network.httpPost) {
      network.httpPost(url, data, (resp: string, err: string) => {
        if (!err) result = resp;
      });
    }
    return result;
  }
  export function httpGetAsync(url: string, callback: (data: string | null, err: string | null) => void): void {
    if (typeof network !== 'undefined' && network.httpGet) {
      network.httpGet(url, (resp: string, err: string) => callback(err ? null : resp, err || null));
    } else {
      callback(null, 'Network API not available');
    }
  }
  export function httpPostAsync(url: string, data: string, callback: (data: string | null, err: string | null) => void): void {
    if (typeof network !== 'undefined' && network.httpPost) {
      network.httpPost(url, data, (resp: string, err: string) => callback(err ? null : resp, err || null));
    } else {
      callback(null, 'Network API not available');
    }
  }
}

export namespace Logger {
  export function info(...args: any[]): void {
    if (typeof logger !== 'undefined' && logger.info) logger.info(...args);
    else if (typeof log !== 'undefined') log(...args);
  }
  export function warn(...args: any[]): void {
    if (typeof logger !== 'undefined' && logger.warn) logger.warn(...args);
    else if (typeof log !== 'undefined') log(...args);
  }
  export function error(...args: any[]): void {
    if (typeof logger !== 'undefined' && logger.error) logger.error(...args);
    else if (typeof log !== 'undefined') log(...args);
  }
  export function debug(...args: any[]): void {
    if (typeof logger !== 'undefined' && logger.debug) logger.debug(...args);
  }
  export function setTitle(title: string): void {
    if (typeof logger !== 'undefined' && logger.setTitle) logger.setTitle(title);
  }
}

export namespace Color {
  export function translate(text: string): string {
    return text;
  }
  export function strip(text: string): string {
    return text.replace(/§[0-9a-fklmnor]/g, '');
  }
}

export namespace Utils {
  export function parseJson(text: string): any {
    if (typeof data !== 'undefined' && data.parseJson) return data.parseJson(text);
    return JSON.parse(text);
  }
  export function toJson(dataObj: any, pretty?: boolean): string {
    if (typeof data !== 'undefined' && data.toJson) return data.toJson(dataObj, pretty);
    return JSON.stringify(dataObj, null, pretty ? 2 : undefined);
  }
  export function md5(text: string): string {
    if (typeof data !== 'undefined' && data.toMD5) return data.toMD5(text);
    return '';
  }
  export function sha1(text: string): string {
    if (typeof data !== 'undefined' && data.toSHA1) return data.toSHA1(text);
    return '';
  }
  export function base64Encode(text: string): string {
    if (typeof data !== 'undefined' && data.toBase64) return data.toBase64(text);
    if (typeof btoa !== 'undefined') return btoa(text);
    return '';
  }
  export function base64Decode(text: string): string {
    if (typeof data !== 'undefined' && data.fromBase64) return data.fromBase64(text);
    if (typeof atob !== 'undefined') return atob(text);
    return '';
  }
  export function randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  export function format(template: string, ...args: any[]): string {
    return template.replace(/{(\d+)}/g, (m, i) => String(args[i] ?? m));
  }
}

export {
  WrappedLsePlayer as PlayerClass,
  WrappedLseItem as ItemClass,
};
