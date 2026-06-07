const _g = globalThis;
function initHooks() {
    if (typeof _g.__ros_hooks === 'undefined') {
        _g.__ros_hooks = { onEnable: [], onDisable: [] };
    }
}
initHooks();
function ensurePlayer(p) {
    return p;
}
function pl(p) {
    return p ? new WrappedLsePlayer(ensurePlayer(p)) : null;
}
function locToPos(loc) {
    if (!loc)
        return null;
    const w = loc.getWorld ? loc.getWorld() : null;
    const dim = w ? (w.getName ? (w.getName() === 'world_nether' ? 1 : w.getName() === 'the_end' ? 2 : 0) : 0) : 0;
    if (typeof loc.getX === 'function') {
        return { x: loc.getX(), y: loc.getY(), z: loc.getZ(), dim, dimId: dim };
    }
    return loc;
}
class WrappedLsePlayer {
    constructor(p) { this._p = p; }
    getName() { return this._p.name ?? this._p.realName ?? ''; }
    getXuid() { return this._p.xuid ?? null; }
    getUUID() { return this._p.uuid ?? null; }
    isOP() { return this._p.isOP ? this._p.isOP() : false; }
    sendMessage(msg) { this._p.tell(msg); }
    kick(reason) { this._p.kick(reason); }
    teleport(loc) { return this._p.teleport(locToPos(loc) ?? loc); }
    getHealth() { return this._p.health ?? 20; }
    setHealth(hp) { this._p.setHealth(hp); }
    getMaxHealth() { return this._p.maxHealth ?? 20; }
    getFoodLevel() { return 20; }
    setFoodLevel(v) { }
    getSaturation() { return 5; }
    setSaturation(v) { }
    getGameMode() { return this._p.gameMode ?? 0; }
    setGameMode(mode) { this._p.setGameMode(mode); }
    giveItem(item) { return this._p.giveItem(item._raw ?? item); }
    getInventory() {
        return wrapContainer(this._p.getInventory());
    }
    getHand() {
        const h = this._p.getHand();
        return h ? new WrappedLseItem(h) : null;
    }
    getOffHand() {
        const h = this._p.getOffHand();
        return h ? new WrappedLseItem(h) : null;
    }
    getArmor() { return wrapContainer(this._p.getArmor()); }
    getEnderChest() { return wrapContainer(this._p.getEnderChest()); }
    clearInventory() { this._p.clearItem(); }
    getLevel() { return this._p.getLevel(); }
    setLevel(v) { this._p.setLevel(v); }
    getExp() { return this._p.getCurrentExperience(); }
    setExp(v) { this._p.setCurrentExperience(v); }
    isOnline() { return true; }
    getPing() {
        const d = this._p.getDevice();
        return d ? d.avgPing : 0;
    }
    getLocale() { return this._p.langCode ?? 'en_US'; }
    isSneaking() { return this._p.isSneaking ?? false; }
    isSprinting() { return this._p.isSprinting?.() ?? false; }
    isSleeping() { return this._p.isSleeping ?? false; }
    isFlying() { return this._p.isFlying ?? false; }
    isCreative() { return this._p.isCreative ?? false; }
    isSurvival() { return this._p.isSurvival ?? false; }
    isSpectator() { return this._p.isSpectator ?? false; }
    isAdventure() { return this._p.isAdventure ?? false; }
    getWorld() { return { getName: () => 'world' }; }
    getLocation() {
        const p = this._p.pos;
        return { getX: () => p.x, getY: () => p.y, getZ: () => p.z, getWorld: () => null, getYaw: () => 0, getPitch: () => 0, distanceTo: () => 0, add: () => null };
    }
    getCompassTarget() { return null; }
    setCompassTarget(loc) { }
    get raw() { return this._p; }
}
class WrappedLseItem {
    constructor(item) { this._item = item; }
    getType() { return this._item.type ?? this._item.name ?? ''; }
    setType(type) { }
    getAmount() { return this._item.count ?? 1; }
    setAmount(n) { this._item.count = n; }
    getDisplayName() { return null; }
    setDisplayName(name) { this._item.setDisplayName(name); }
    getLore() { return this._item.lore ?? []; }
    setLore(lines) { this._item.setLore(lines); }
    getDamage() { return this._item.damage ?? 0; }
    setDamage(d) { this._item.setDamage(d); }
    getMaxDamage() { return this._item.maxDamage ?? 0; }
    isNull() { return this._item.isNull ? this._item.isNull() : false; }
    clone() { return new WrappedLseItem(this._item.clone()); }
    getNbt() {
        const n = this._item.getNbt();
        return n ? n.toObject() : null;
    }
    setNbt(nbt) {
        const n = this._item.getNbt();
        if (n)
            Object.entries(nbt).forEach(([k, v]) => n.setString(k, String(v)));
    }
    get raw() { return this._item; }
}
function wrapContainer(c) {
    if (!c)
        return null;
    return {
        getSize: () => c.size ?? 0,
        getItem: (slot) => { const i = c.getItem(slot); return i ? new WrappedLseItem(i) : null; },
        setItem: (slot, item) => c.setItem(slot, item._raw ?? item),
        addItem: (item) => { c.addItem(item._raw ?? item); return true; },
        removeItem: (slot, count) => c.removeItem(slot, count),
        getAllItems: () => (c.getAllItems() ?? []).map((i) => new WrappedLseItem(i)),
        clear: () => c.removeAllItems(),
        isEmpty: () => c.isEmpty(),
        hasRoomFor: (item) => c.hasRoomFor(item._raw ?? item),
    };
}
const LSE_EVENT_MAP = {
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
export var Event;
(function (Event) {
    function listen(event, handler) {
        const lseName = LSE_EVENT_MAP[event];
        if (!lseName) {
            log(`[Rosetta] Unknown event: ${event}`);
            return false;
        }
        return mc.listen(lseName, (...args) => {
            const ctx = {};
            const first = args[0];
            if (first && typeof first === 'object') {
                if (first.name !== undefined || first.realName !== undefined || first.xuid !== undefined) {
                    ctx.getPlayer = () => pl(first);
                    ctx.getEntity = () => null;
                }
                else if (first.type !== undefined && first.id !== undefined) {
                    ctx.getEntity = () => first;
                    ctx.getPlayer = () => null;
                }
                else if (first.name !== undefined && first.pos !== undefined && first.id === undefined) {
                    ctx.getBlock = () => first;
                    ctx.getPlayer = () => args[1] ? pl(args[1]) : null;
                }
                else {
                    ctx.getPlayer = () => null;
                    ctx.getEntity = () => null;
                }
            }
            else {
                ctx.getPlayer = () => null;
                ctx.getEntity = () => null;
            }
            ctx.getBlock = () => null;
            ctx.getWorld = () => null;
            ctx.setCancelled = (v) => { if (v === false && typeof args[args.length - 1] === 'function')
                return; };
            ctx.isCancelled = () => false;
            ctx.get = (name) => null;
            ctx.args = args;
            handler(ctx);
        });
    }
    Event.listen = listen;
})(Event || (Event = {}));
export var Command;
(function (Command) {
    function register(name, description, executor) {
        try {
            const cmd = mc.newCommand(name, description, PermType.Any);
            cmd.setCallback((_cmd, _origin, output, results) => {
                const ctx = {
                    sender: _origin.getPlayer() ? pl(_origin.getPlayer()) : null,
                    args: Object.values(results || {}).filter((v) => typeof v !== 'object').map(String),
                    isPlayer: () => !!_origin.getPlayer(),
                    isConsole: () => !_origin.getPlayer(),
                    getPlayer: () => pl(_origin.getPlayer()),
                    reply: (msg) => {
                        const p = _origin.getPlayer();
                        if (p)
                            p.tell(msg);
                        else
                            output.success(msg);
                    },
                };
                executor(ctx);
            });
            cmd.setup();
            return true;
        }
        catch (e) {
            log(`[Rosetta] Failed to register command /${name}: ${e}`);
            return false;
        }
    }
    Command.register = register;
})(Command || (Command = {}));
export var Player;
(function (Player) {
    function get(name) {
        const p = mc.getPlayer(name);
        return pl(p);
    }
    Player.get = get;
    function getExact(name) {
        const p = mc.getPlayer(name);
        return pl(p);
    }
    Player.getExact = getExact;
    function getAll() {
        return (mc.getOnlinePlayers() || []).map((p) => pl(p));
    }
    Player.getAll = getAll;
    function isOnline(name) {
        return !!mc.getPlayer(name);
    }
    Player.isOnline = isOnline;
    function broadcast(message) {
        mc.broadcast(message);
    }
    Player.broadcast = broadcast;
    function sendMessage(player, message) {
        if (player && player.sendMessage)
            player.sendMessage(message);
        else if (player && player.tell)
            player.tell(message);
    }
    Player.sendMessage = sendMessage;
    function kick(player, reason) {
        if (player && player.kick)
            player.kick(reason);
    }
    Player.kick = kick;
    function teleport(player, loc) {
        if (player && player.teleport)
            return player.teleport(locToPos(loc) ?? loc);
        return false;
    }
    Player.teleport = teleport;
    function getHealth(player) {
        return player?.getHealth ? player.getHealth() : 20;
    }
    Player.getHealth = getHealth;
    function setHealth(player, hp) {
        if (player && player.setHealth)
            player.setHealth(hp);
    }
    Player.setHealth = setHealth;
    function getMaxHealth(player) {
        return player?.getMaxHealth ? player.getMaxHealth() : 20;
    }
    Player.getMaxHealth = getMaxHealth;
    function getFoodLevel(player) {
        return 20;
    }
    Player.getFoodLevel = getFoodLevel;
    function setFoodLevel(player, v) {
    }
    Player.setFoodLevel = setFoodLevel;
    function getSaturation(player) {
        return 5;
    }
    Player.getSaturation = getSaturation;
    function setSaturation(player, v) {
    }
    Player.setSaturation = setSaturation;
    function getGameMode(player) {
        return player?.getGameMode ? player.getGameMode() : 0;
    }
    Player.getGameMode = getGameMode;
    function setGameMode(player, mode) {
        if (player && player.setGameMode)
            player.setGameMode(mode);
    }
    Player.setGameMode = setGameMode;
    function giveItem(player, item) {
        if (player && player.giveItem)
            return player.giveItem(item);
        return false;
    }
    Player.giveItem = giveItem;
    function clearInventory(player) {
        if (player && player.clearInventory)
            player.clearInventory();
    }
    Player.clearInventory = clearInventory;
    function getHand(player) {
        return player?.getHand ? player.getHand() : null;
    }
    Player.getHand = getHand;
    function getOffHand(player) {
        return player?.getOffHand ? player.getOffHand() : null;
    }
    Player.getOffHand = getOffHand;
    function getLevel(player) {
        return player?.getLevel ? player.getLevel() : 0;
    }
    Player.getLevel = getLevel;
    function setLevel(player, v) {
        if (player && player.setLevel)
            player.setLevel(v);
    }
    Player.setLevel = setLevel;
    function getExp(player) {
        return player?.getExp ? player.getExp() : 0;
    }
    Player.getExp = getExp;
    function setExp(player, v) {
        if (player && player.setExp)
            player.setExp(v);
    }
    Player.setExp = setExp;
    function getPing(player) {
        return player?.getPing ? player.getPing() : 0;
    }
    Player.getPing = getPing;
    function getLocale(player) {
        return player?.getLocale ? player.getLocale() : 'en_US';
    }
    Player.getLocale = getLocale;
    function isSneaking(player) {
        return player?.isSneaking ? player.isSneaking() : false;
    }
    Player.isSneaking = isSneaking;
    function isSprinting(player) {
        return player?.isSprinting ? player.isSprinting() : false;
    }
    Player.isSprinting = isSprinting;
    function isSleeping(player) {
        return player?.isSleeping ? player.isSleeping() : false;
    }
    Player.isSleeping = isSleeping;
    function isFlying(player) {
        return player?.isFlying ? player.isFlying() : false;
    }
    Player.isFlying = isFlying;
    function isCreative(player) {
        return player?.isCreative ? player.isCreative() : false;
    }
    Player.isCreative = isCreative;
    function isSurvival(player) {
        return player?.isSurvival ? player.isSurvival() : false;
    }
    Player.isSurvival = isSurvival;
    function isSpectator(player) {
        return player?.isSpectator ? player.isSpectator() : false;
    }
    Player.isSpectator = isSpectator;
    function isAdventure(player) {
        return player?.isAdventure ? player.isAdventure() : false;
    }
    Player.isAdventure = isAdventure;
    function isOP(player) {
        return player?.isOP ? player.isOP() : false;
    }
    Player.isOP = isOP;
    function setCompassTarget(player, loc) {
    }
    Player.setCompassTarget = setCompassTarget;
    function getCompassTarget(player) {
        return null;
    }
    Player.getCompassTarget = getCompassTarget;
})(Player || (Player = {}));
export var Item;
(function (Item) {
    function create(type, amount = 1) {
        const item = mc.newItem(type, amount);
        return item ? new WrappedLseItem(item) : null;
    }
    Item.create = create;
    function getType(item) {
        return item?.getType ? item.getType() : '';
    }
    Item.getType = getType;
    function setType(item, type) {
    }
    Item.setType = setType;
    function getAmount(item) {
        return item?.getAmount ? item.getAmount() : 1;
    }
    Item.getAmount = getAmount;
    function setAmount(item, n) {
        if (item && item.setAmount)
            item.setAmount(n);
    }
    Item.setAmount = setAmount;
    function getDisplayName(item) {
        return item?.getDisplayName ? item.getDisplayName() : null;
    }
    Item.getDisplayName = getDisplayName;
    function setDisplayName(item, name) {
        if (item && item.setDisplayName)
            item.setDisplayName(name);
    }
    Item.setDisplayName = setDisplayName;
    function getLore(item) {
        return item?.getLore ? item.getLore() : [];
    }
    Item.getLore = getLore;
    function setLore(item, lines) {
        if (item && item.setLore)
            item.setLore(lines);
    }
    Item.setLore = setLore;
    function getDamage(item) {
        return item?.getDamage ? item.getDamage() : 0;
    }
    Item.getDamage = getDamage;
    function setDamage(item, d) {
        if (item && item.setDamage)
            item.setDamage(d);
    }
    Item.setDamage = setDamage;
})(Item || (Item = {}));
export var Block;
(function (Block) {
    function get(world, x, y, z) {
        const pos = mc.newIntPos(x, y, z, 0);
        return mc.getBlock(pos);
    }
    Block.get = get;
    function set(world, x, y, z, type) {
        const pos = mc.newIntPos(x, y, z, 0);
        mc.setBlock(pos, type);
    }
    Block.set = set;
    function getType(block) {
        return block?.name ?? block?.type ?? '';
    }
    Block.getType = getType;
    function breakBlock(block, drop) {
        if (block && block.destroyBlock)
            block.destroyBlock(drop);
    }
    Block.breakBlock = breakBlock;
    function getNbt(block) {
        if (block && block.getNbt) {
            const n = block.getNbt();
            return n ? n.toObject() : null;
        }
        return null;
    }
    Block.getNbt = getNbt;
})(Block || (Block = {}));
export var World;
(function (World) {
    function get(name) {
        return null;
    }
    World.get = get;
    function getAll() {
        return [];
    }
    World.getAll = getAll;
    function getTime(world) {
        return mc.getTime();
    }
    World.getTime = getTime;
    function setTime(world, t) {
        mc.setTime(t);
    }
    World.setTime = setTime;
    function getWeather(world) {
        return mc.getWeather();
    }
    World.getWeather = getWeather;
    function setWeather(world, w) {
        mc.setWeather(w);
    }
    World.setWeather = setWeather;
    function isThundering(world) {
        return mc.getWeather() === 1;
    }
    World.isThundering = isThundering;
    function setThundering(world, v) {
    }
    World.setThundering = setThundering;
    function hasStorm(world) {
        return mc.getWeather() === 1;
    }
    World.hasStorm = hasStorm;
    function setStorm(world, v) {
    }
    World.setStorm = setStorm;
    function getDifficulty(world) {
        return 'NORMAL';
    }
    World.getDifficulty = getDifficulty;
    function setDifficulty(world, d) {
    }
    World.setDifficulty = setDifficulty;
    function getSpawnLocation(world) {
        return null;
    }
    World.getSpawnLocation = getSpawnLocation;
    function setSpawnLocation(world, loc) {
    }
    World.setSpawnLocation = setSpawnLocation;
    function getPlayers(world) {
        return Player.getAll();
    }
    World.getPlayers = getPlayers;
    function createExplosion(world, loc, power) {
        const p = loc ? { x: loc.getX?.() ?? 0, y: loc.getY?.() ?? 0, z: loc.getZ?.() ?? 0, dim: 0, dimId: 0 } : { x: 0, y: 0, z: 0, dim: 0, dimId: 0 };
        mc.explode(p, power, true, false);
    }
    World.createExplosion = createExplosion;
    function strikeLightning(world, loc) {
    }
    World.strikeLightning = strikeLightning;
})(World || (World = {}));
export var Server;
(function (Server) {
    function broadcast(message) {
        mc.broadcast(message);
    }
    Server.broadcast = broadcast;
    function executeCommand(cmd) {
        return mc.runcmd(cmd);
    }
    Server.executeCommand = executeCommand;
    function getOnlinePlayers() {
        return Player.getAll();
    }
    Server.getOnlinePlayers = getOnlinePlayers;
    function getMaxPlayers() {
        return 20;
    }
    Server.getMaxPlayers = getMaxPlayers;
    function getMotd() {
        return 'Minecraft Server';
    }
    Server.getMotd = getMotd;
    function getVersion() {
        return mc.getBDSVersion ? mc.getBDSVersion() : 'unknown';
    }
    Server.getVersion = getVersion;
    function getWorld(name) {
        return null;
    }
    Server.getWorld = getWorld;
    function getWorlds() {
        return [];
    }
    Server.getWorlds = getWorlds;
    function setMotd(motd) {
        if (mc.setMotd)
            mc.setMotd(motd);
    }
    Server.setMotd = setMotd;
    function getTime() {
        return mc.getTime();
    }
    Server.getTime = getTime;
    function setTime(t) {
        mc.setTime(t);
    }
    Server.setTime = setTime;
    function onEnable(callback) {
        _g.__ros_hooks.onEnable.push(callback);
    }
    Server.onEnable = onEnable;
    function onDisable(callback) {
        _g.__ros_hooks.onDisable.push(callback);
    }
    Server.onDisable = onDisable;
    function getPluginName() {
        return 'RosettaPlugin';
    }
    Server.getPluginName = getPluginName;
    function getPluginVersion() {
        return '0.1.0';
    }
    Server.getPluginVersion = getPluginVersion;
})(Server || (Server = {}));
export var Scheduler;
(function (Scheduler) {
    function delay(ticks, callback) {
        const id = setTimeout(callback, ticks * 50);
        return { cancel: () => clearTimeout(id), isCancelled: () => false };
    }
    Scheduler.delay = delay;
    function interval(ticks, callback) {
        const id = setInterval(callback, ticks * 50);
        return { cancel: () => clearInterval(id), isCancelled: () => false };
    }
    Scheduler.interval = interval;
    function run(callback) {
        return delay(1, callback);
    }
    Scheduler.run = run;
    function runAsync(callback) {
        return delay(1, callback);
    }
    Scheduler.runAsync = runAsync;
    function cancel(task) {
        if (task && task.cancel)
            task.cancel();
    }
    Scheduler.cancel = cancel;
})(Scheduler || (Scheduler = {}));
export var GUI;
(function (GUI) {
    function createSimple(title, content) {
        const form = mc.newSimpleForm();
        form.setTitle(title);
        form.setContent(content);
        let buttons = [];
        const origAddButton = form.addButton.bind(form);
        form.addButton = (text, image) => {
            buttons.push({ text, image });
            origAddButton(text, image);
            return form;
        };
        return {
            setTitle: (t) => { form.setTitle(t); return form; },
            setContent: (c) => { form.setContent(c); return form; },
            addButton: (text, image) => {
                buttons.push({ text, image });
                origAddButton(text, image);
                return form;
            },
            show: (player, cb) => {
                const raw = player?.raw ?? player;
                raw.sendSimpleForm(form, (p, idx) => cb(pl(p), idx));
            },
        };
    }
    GUI.createSimple = createSimple;
    function createCustom(title) {
        const form = mc.newCustomForm();
        form.setTitle(title);
        let fields = [];
        return {
            setTitle: (t) => { form.setTitle(t); return form; },
            addLabel: (text) => { form.addLabel(text); return form; },
            addInput: (title, placeholder, defaultValue) => {
                form.addInput(title, placeholder, defaultValue);
                return form;
            },
            addSwitch: (title, defaultValue) => {
                form.addSwitch(title, defaultValue);
                return form;
            },
            addDropdown: (title, options, defaultIndex) => {
                form.addDropdown(title, options, defaultIndex);
                return form;
            },
            addSlider: (title, min, max, step, defaultVal) => {
                form.addSlider(title, min, max, step, defaultVal);
                return form;
            },
            addStepSlider: (title, steps, defaultIndex) => {
                form.addStepSlider(title, steps, defaultIndex);
                return form;
            },
            show: (player, cb) => {
                const raw = player?.raw ?? player;
                raw.sendCustomForm(form, (p, r) => cb(pl(p), r));
            },
        };
    }
    GUI.createCustom = createCustom;
})(GUI || (GUI = {}));
export var Database;
(function (Database) {
    function open(path) {
        const db = (typeof data !== 'undefined' && data.openDB) ? data.openDB(path) : null;
        if (!db) {
            return {
                get: () => null,
                set: () => false,
                'delete': () => false,
                del: () => false,
                listKeys: () => [],
                close: () => { },
            };
        }
        return {
            get: (key) => db.get(key),
            set: (key, value) => db.set(key, value),
            'delete': (key) => db.del(key),
            del: (key) => db.del(key),
            listKeys: () => db.listKey ? db.listKey() : [],
            close: () => db.close(),
        };
    }
    Database.open = open;
})(Database || (Database = {}));
export var File;
(function (File) {
    function read(p) {
        if (typeof file !== 'undefined' && file.readFrom)
            return file.readFrom(p);
        return null;
    }
    File.read = read;
    function write(p, content) {
        if (typeof file !== 'undefined' && file.writeTo)
            return file.writeTo(p, content);
        return false;
    }
    File.write = write;
    function append(p, content) {
        if (typeof file !== 'undefined' && file.writeLine)
            return file.writeLine(p, content);
        return false;
    }
    File.append = append;
    function exists(p) {
        if (typeof file !== 'undefined' && file.exists)
            return file.exists(p);
        return false;
    }
    File.exists = exists;
    function remove(p) {
        if (typeof file !== 'undefined' && file['delete'])
            return file['delete'](p);
        return false;
    }
    File.remove = remove;
    function isDirectory(p) {
        if (typeof file !== 'undefined' && file.checkIsDir)
            return file.checkIsDir(p);
        return false;
    }
    File.isDirectory = isDirectory;
    function list(p) {
        if (typeof file !== 'undefined' && file.getFilesList)
            return file.getFilesList(p);
        return [];
    }
    File.list = list;
    function createDirectory(p) {
        if (typeof file !== 'undefined' && file.createDir)
            return file.createDir(p);
        return false;
    }
    File.createDirectory = createDirectory;
})(File || (File = {}));
export var Network;
(function (Network) {
    function httpGet(url) {
        let result = null;
        if (typeof network !== 'undefined' && network.httpGet) {
            network.httpGet(url, (resp, err) => {
                if (!err)
                    result = resp;
            });
        }
        return result;
    }
    Network.httpGet = httpGet;
    function httpPost(url, data) {
        let result = null;
        if (typeof network !== 'undefined' && network.httpPost) {
            network.httpPost(url, data, (resp, err) => {
                if (!err)
                    result = resp;
            });
        }
        return result;
    }
    Network.httpPost = httpPost;
    function httpGetAsync(url, callback) {
        if (typeof network !== 'undefined' && network.httpGet) {
            network.httpGet(url, (resp, err) => callback(err ? null : resp, err || null));
        }
        else {
            callback(null, 'Network API not available');
        }
    }
    Network.httpGetAsync = httpGetAsync;
    function httpPostAsync(url, data, callback) {
        if (typeof network !== 'undefined' && network.httpPost) {
            network.httpPost(url, data, (resp, err) => callback(err ? null : resp, err || null));
        }
        else {
            callback(null, 'Network API not available');
        }
    }
    Network.httpPostAsync = httpPostAsync;
})(Network || (Network = {}));
export var Logger;
(function (Logger) {
    function info(...args) {
        if (typeof logger !== 'undefined' && logger.info)
            logger.info(...args);
        else if (typeof log !== 'undefined')
            log(...args);
    }
    Logger.info = info;
    function warn(...args) {
        if (typeof logger !== 'undefined' && logger.warn)
            logger.warn(...args);
        else if (typeof log !== 'undefined')
            log(...args);
    }
    Logger.warn = warn;
    function error(...args) {
        if (typeof logger !== 'undefined' && logger.error)
            logger.error(...args);
        else if (typeof log !== 'undefined')
            log(...args);
    }
    Logger.error = error;
    function debug(...args) {
        if (typeof logger !== 'undefined' && logger.debug)
            logger.debug(...args);
    }
    Logger.debug = debug;
    function setTitle(title) {
        if (typeof logger !== 'undefined' && logger.setTitle)
            logger.setTitle(title);
    }
    Logger.setTitle = setTitle;
})(Logger || (Logger = {}));
export var Color;
(function (Color) {
    function translate(text) {
        return text;
    }
    Color.translate = translate;
    function strip(text) {
        return text.replace(/§[0-9a-fklmnor]/g, '');
    }
    Color.strip = strip;
})(Color || (Color = {}));
export var Utils;
(function (Utils) {
    function parseJson(text) {
        if (typeof data !== 'undefined' && data.parseJson)
            return data.parseJson(text);
        return JSON.parse(text);
    }
    Utils.parseJson = parseJson;
    function toJson(dataObj, pretty) {
        if (typeof data !== 'undefined' && data.toJson)
            return data.toJson(dataObj, pretty);
        return JSON.stringify(dataObj, null, pretty ? 2 : undefined);
    }
    Utils.toJson = toJson;
    function md5(text) {
        if (typeof data !== 'undefined' && data.toMD5)
            return data.toMD5(text);
        return '';
    }
    Utils.md5 = md5;
    function sha1(text) {
        if (typeof data !== 'undefined' && data.toSHA1)
            return data.toSHA1(text);
        return '';
    }
    Utils.sha1 = sha1;
    function base64Encode(text) {
        if (typeof data !== 'undefined' && data.toBase64)
            return data.toBase64(text);
        if (typeof btoa !== 'undefined')
            return btoa(text);
        return '';
    }
    Utils.base64Encode = base64Encode;
    function base64Decode(text) {
        if (typeof data !== 'undefined' && data.fromBase64)
            return data.fromBase64(text);
        if (typeof atob !== 'undefined')
            return atob(text);
        return '';
    }
    Utils.base64Decode = base64Decode;
    function randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    Utils.randomInt = randomInt;
    function format(template, ...args) {
        return template.replace(/{(\d+)}/g, (m, i) => String(args[i] ?? m));
    }
    Utils.format = format;
})(Utils || (Utils = {}));
export { WrappedLsePlayer as PlayerClass, WrappedLseItem as ItemClass, };
