const _g = globalThis;
function initHooks() {
    if (typeof _g.__ros_hooks === 'undefined') {
        _g.__ros_hooks = { onEnable: [], onDisable: [] };
    }
}
initHooks();
function jarray(arr) {
    if (typeof Java !== 'undefined' && Java.toArray) {
        const list = new Java.util.ArrayList();
        arr.forEach((v) => list.add(v));
        return list;
    }
    return arr;
}
function jstr(s) {
    return s;
}
function wrapPlayer(p) {
    if (!p)
        return null;
    return new BukkitPlayerWrapper(p);
}
class BukkitPlayerWrapper {
    constructor(p) { this._p = p; }
    getName() { return this._p.getName(); }
    getXuid() { return null; }
    getUUID() {
        try {
            return this._p.getUniqueId().toString();
        }
        catch (e) {
            return null;
        }
    }
    isOP() { return this._p.isOp(); }
    sendMessage(msg) { this._p.sendMessage(msg); }
    kick(reason) { this._p.kickPlayer(reason ?? ''); }
    teleport(loc) {
        try {
            this._p.teleport(loc);
            return true;
        }
        catch (e) {
            return false;
        }
    }
    getHealth() { return this._p.getHealth(); }
    setHealth(hp) { this._p.setHealth(hp); }
    getMaxHealth() { return this._p.getMaxHealth(); }
    getFoodLevel() { return this._p.getFoodLevel(); }
    setFoodLevel(v) { this._p.setFoodLevel(v); }
    getSaturation() { return this._p.getSaturation(); }
    setSaturation(v) { this._p.setSaturation(v); }
    getGameMode() { return this._p.getGameMode().ordinal(); }
    setGameMode(mode) {
        const modes = GameMode.values();
        this._p.setGameMode(modes[mode] || modes[0]);
    }
    giveItem(item) {
        const raw = item?._raw ?? item;
        this._p.getInventory().addItem(raw);
        return true;
    }
    getInventory() {
        return wrapBukkitInventory(this._p.getInventory());
    }
    getHand() {
        const item = this._p.getInventory().getItemInMainHand();
        return item ? new BukkitItemWrapper(item) : null;
    }
    getOffHand() {
        const item = this._p.getInventory().getItemInOffHand();
        return item ? new BukkitItemWrapper(item) : null;
    }
    getArmor() {
        return wrapBukkitInventory(this._p.getInventory());
    }
    getEnderChest() {
        return wrapBukkitInventory(this._p.getEnderChest());
    }
    clearInventory() { this._p.getInventory().clear(); }
    getLevel() { return this._p.getLevel(); }
    setLevel(v) { this._p.setLevel(v); }
    getExp() { return this._p.getExp(); }
    setExp(v) { this._p.setExp(v); }
    isOnline() { return this._p.isOnline(); }
    getPing() {
        if (this._p.getPing)
            return this._p.getPing();
        return 0;
    }
    getLocale() {
        if (this._p.getLocale)
            return this._p.getLocale();
        return 'en_US';
    }
    isSneaking() { return this._p.isSneaking(); }
    isSprinting() { return this._p.isSprinting(); }
    isSleeping() { return this._p.isSleeping(); }
    isFlying() { return this._p.isFlying(); }
    isCreative() { return this._p.getGameMode() === GameMode.CREATIVE; }
    isSurvival() { return this._p.getGameMode() === GameMode.SURVIVAL; }
    isSpectator() { return this._p.getGameMode() === GameMode.SPECTATOR; }
    isAdventure() { return this._p.getGameMode() === GameMode.ADVENTURE; }
    getWorld() {
        return wrapBukkitWorld(this._p.getWorld());
    }
    getLocation() {
        return this._p.getLocation();
    }
    getCompassTarget() {
        return this._p.getCompassTarget();
    }
    setCompassTarget(loc) {
        this._p.setCompassTarget(loc);
    }
    get raw() { return this._p; }
}
class BukkitItemWrapper {
    constructor(item) { this._item = item; }
    getType() { return this._item.getType().name(); }
    setType(type) {
        const mat = Material.matchMaterial(type);
        if (mat)
            this._item.setType(mat);
    }
    getAmount() { return this._item.getAmount(); }
    setAmount(n) { this._item.setAmount(n); }
    getDisplayName() {
        if (this._item.getItemMeta && this._item.getItemMeta().hasDisplayName()) {
            return this._item.getItemMeta().getDisplayName();
        }
        return null;
    }
    setDisplayName(name) {
        const meta = this._item.getItemMeta();
        meta.setDisplayName(name);
        this._item.setItemMeta(meta);
    }
    getLore() {
        const meta = this._item.getItemMeta();
        if (meta.hasLore()) {
            const lore = meta.getLore();
            const out = [];
            for (let i = 0; i < lore.size(); i++)
                out.push(lore.get(i));
            return out;
        }
        return [];
    }
    setLore(lines) {
        const meta = this._item.getItemMeta();
        const lore = new (Java.type('java.util.ArrayList'))();
        lines.forEach((l) => lore.add(l));
        meta.setLore(lore);
        this._item.setItemMeta(meta);
    }
    getDamage() { return this._item.getDurability(); }
    setDamage(d) { this._item.setDurability(d); }
    getMaxDamage() { return this._item.getType().getMaxDurability(); }
    isNull() { return this._item.getType().isAir(); }
    clone() { return new BukkitItemWrapper(this._item.clone()); }
    getNbt() { return null; }
    setNbt(nbt) { }
    get raw() { return this._item; }
}
function wrapBukkitInventory(inv) {
    if (!inv)
        return null;
    return {
        getSize: () => inv.getSize(),
        getItem: (slot) => {
            const i = inv.getItem(slot);
            return i ? new BukkitItemWrapper(i) : null;
        },
        setItem: (slot, item) => inv.setItem(slot, item._raw ?? item),
        addItem: (item) => {
            const left = inv.addItem(item._raw ?? item);
            return left.isEmpty();
        },
        removeItem: (slot, count) => inv.setItem(slot, null),
        getAllItems: () => {
            const contents = inv.getContents();
            const out = [];
            for (let i = 0; i < contents.length; i++) {
                if (contents[i])
                    out.push(new BukkitItemWrapper(contents[i]));
            }
            return out;
        },
        clear: () => inv.clear(),
        isEmpty: () => {
            const contents = inv.getContents();
            for (let i = 0; i < contents.length; i++) {
                if (contents[i] && !contents[i].getType().isAir())
                    return false;
            }
            return true;
        },
        hasRoomFor: (item) => {
            const left = inv.addItem(item._raw ?? item);
            if (!left.isEmpty()) {
                inv.removeItem(left.values().toArray()[0]);
                return false;
            }
            return true;
        },
    };
}
function wrapBukkitWorld(w) {
    if (!w)
        return null;
    return {
        getName: () => w.getName(),
        getTime: () => w.getTime(),
        setTime: (t) => w.setTime(t),
        getFullTime: () => w.getFullTime(),
        setFullTime: (t) => w.setFullTime(t),
        isThundering: () => w.isThundering(),
        setThundering: (v) => w.setThundering(v),
        hasStorm: () => w.hasStorm(),
        setStorm: (v) => w.setStorm(v),
        getDifficulty: () => w.getDifficulty().name(),
        setDifficulty: (d) => {
            try {
                const clazz = Java.type('org.bukkit.Difficulty');
                w.setDifficulty(clazz.valueOf(d));
            }
            catch (e) { }
        },
        getSpawnLocation: () => w.getSpawnLocation(),
        setSpawnLocation: (loc) => w.setSpawnLocation(loc),
        getEnvironment: () => w.getEnvironment().name(),
        getSeed: () => w.getSeed(),
        getMaxHeight: () => w.getMaxHeight(),
        getPlayers: () => {
            const players = w.getPlayers();
            const out = [];
            for (let i = 0; i < players.size(); i++)
                out.push(wrapPlayer(players.get(i)));
            return out;
        },
        getEntities: () => {
            const entities = w.getEntities();
            const out = [];
            for (let i = 0; i < entities.size(); i++)
                out.push(entities.get(i));
            return out;
        },
    };
}
const MCJS_EVENT_MAP = {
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
export var Event;
(function (Event) {
    function listen(event, handler) {
        const mcjsEvent = MCJS_EVENT_MAP[event];
        if (!mcjsEvent) {
            api.logWarning(`[Rosetta] Unknown event: ${event}`);
            return false;
        }
        try {
            api.registerEvent(mcjsEvent, (ev) => {
                const ctx = {
                    getPlayer: () => {
                        try {
                            if (ev.getPlayer)
                                return wrapPlayer(ev.getPlayer());
                            if (ev.getEntity && typeof ev.getEntity()?.getHealth === 'function')
                                return wrapPlayer(ev.getEntity());
                        }
                        catch (e) { }
                        return null;
                    },
                    getEntity: () => {
                        try {
                            if (ev.getEntity) {
                                const e = ev.getEntity();
                                if (e)
                                    return e;
                            }
                        }
                        catch (e) { }
                        return null;
                    },
                    getBlock: () => {
                        try {
                            if (ev.getBlock)
                                return ev.getBlock();
                            if (ev.getClickedBlock)
                                return ev.getClickedBlock();
                        }
                        catch (e) { }
                        return null;
                    },
                    getWorld: () => {
                        try {
                            if (ev.getBlock && ev.getBlock().getWorld)
                                return wrapBukkitWorld(ev.getBlock().getWorld());
                            if (ev.getEntity && ev.getEntity().getWorld)
                                return wrapBukkitWorld(ev.getEntity().getWorld());
                        }
                        catch (e) { }
                        return null;
                    },
                    setCancelled: (v) => {
                        try {
                            if (ev.setCancelled)
                                ev.setCancelled(v);
                        }
                        catch (e) { }
                    },
                    isCancelled: () => {
                        try {
                            return ev.isCancelled ? ev.isCancelled() : false;
                        }
                        catch (e) {
                            return false;
                        }
                    },
                    get: (name) => {
                        try {
                            return ev[name] ? (typeof ev[name] === 'function' ? ev[name]() : ev[name]) : null;
                        }
                        catch (e) {
                            return null;
                        }
                    },
                };
                handler(ctx);
            });
            return true;
        }
        catch (e) {
            api.logError(`[Rosetta] Failed to register event ${event}: ${e}`);
            return false;
        }
    }
    Event.listen = listen;
})(Event || (Event = {}));
export var Command;
(function (Command) {
    function register(name, description, executor) {
        try {
            api.registerCommand(name, description, '', (sender, args) => {
                const ctx = {
                    sender: typeof sender?.getHealth === 'function' ? wrapPlayer(sender) : null,
                    args: args,
                    isPlayer: () => typeof sender?.getHealth === 'function',
                    isConsole: () => typeof sender?.getHealth !== 'function',
                    getPlayer: () => typeof sender?.getHealth === 'function' ? wrapPlayer(sender) : null,
                    reply: (msg) => sender.sendMessage(msg),
                };
                executor(ctx);
                return true;
            });
            return true;
        }
        catch (e) {
            api.logError(`[Rosetta] Failed to register command /${name}: ${e}`);
            return false;
        }
    }
    Command.register = register;
})(Command || (Command = {}));
export var Player;
(function (Player) {
    function get(name) {
        const p = api.getPlayer(name);
        return wrapPlayer(p);
    }
    Player.get = get;
    function getExact(name) {
        const p = api.getPlayerExact(name);
        return wrapPlayer(p);
    }
    Player.getExact = getExact;
    function getAll() {
        const players = api.getOnlinePlayers();
        const out = [];
        if (players) {
            if (players.toArray) {
                const arr = players.toArray();
                for (let i = 0; i < arr.length; i++)
                    out.push(wrapPlayer(arr[i]));
            }
            else if (players.forEach) {
                players.forEach((p) => out.push(wrapPlayer(p)));
            }
            else if (Array.isArray(players)) {
                players.forEach((p) => out.push(wrapPlayer(p)));
            }
        }
        return out;
    }
    Player.getAll = getAll;
    function isOnline(name) {
        return api.isPlayerOnline(name);
    }
    Player.isOnline = isOnline;
    function broadcast(message) {
        api.broadcast(message);
    }
    Player.broadcast = broadcast;
    function sendMessage(player, message) {
        if (player && player.sendMessage)
            player.sendMessage(message);
    }
    Player.sendMessage = sendMessage;
    function kick(player, reason) {
        if (player && player.kick)
            player.kick(reason ?? '');
    }
    Player.kick = kick;
    function teleport(player, loc) {
        if (player && player.teleport)
            return player.teleport(loc);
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
        return player?.getFoodLevel ? player.getFoodLevel() : 20;
    }
    Player.getFoodLevel = getFoodLevel;
    function setFoodLevel(player, v) {
        if (player && player.setFoodLevel)
            player.setFoodLevel(v);
    }
    Player.setFoodLevel = setFoodLevel;
    function getSaturation(player) {
        return player?.getSaturation ? player.getSaturation() : 5;
    }
    Player.getSaturation = getSaturation;
    function setSaturation(player, v) {
        if (player && player.setSaturation)
            player.setSaturation(v);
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
        if (player && player.setCompassTarget)
            player.setCompassTarget(loc);
    }
    Player.setCompassTarget = setCompassTarget;
    function getCompassTarget(player) {
        return player?.getCompassTarget ? player.getCompassTarget() : null;
    }
    Player.getCompassTarget = getCompassTarget;
})(Player || (Player = {}));
export var Item;
(function (Item) {
    function create(type, amount = 1) {
        const mat = Material.matchMaterial(type);
        if (!mat)
            return null;
        const item = new ItemStack(mat, amount);
        return new BukkitItemWrapper(item);
    }
    Item.create = create;
    function getType(item) {
        return item?.getType ? item.getType() : '';
    }
    Item.getType = getType;
    function setType(item, type) {
        if (item && item.setType)
            item.setType(type);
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
        if (world && world.getBlockAt)
            return world.getBlockAt(x, y, z);
        return null;
    }
    Block.get = get;
    function set(world, x, y, z, type) {
        if (!world)
            return;
        const block = world.getBlockAt(x, y, z);
        const mat = Material.matchMaterial(type);
        if (mat)
            block.setType(mat);
    }
    Block.set = set;
    function getType(block) {
        return block?.getType ? block.getType().name() : '';
    }
    Block.getType = getType;
    function breakBlock(block, drop) {
        if (block)
            block.breakNaturally();
    }
    Block.breakBlock = breakBlock;
    function getNbt(block) {
        return null;
    }
    Block.getNbt = getNbt;
})(Block || (Block = {}));
export var World;
(function (World) {
    function get(name) {
        const w = api.getWorld(name);
        return wrapBukkitWorld(w);
    }
    World.get = get;
    function getAll() {
        const worlds = api.getWorlds();
        const out = [];
        if (worlds) {
            for (let i = 0; i < worlds.size(); i++)
                out.push(wrapBukkitWorld(worlds.get(i)));
        }
        return out;
    }
    World.getAll = getAll;
    function getTime(world) {
        return world?.getTime ? world.getTime() : 0;
    }
    World.getTime = getTime;
    function setTime(world, t) {
        if (world && world.setTime)
            world.setTime(t);
    }
    World.setTime = setTime;
    function getWeather(world) {
        if (!world)
            return 0;
        if (world.hasStorm())
            return 1;
        return 0;
    }
    World.getWeather = getWeather;
    function setWeather(world, w) {
        if (!world)
            return;
        if (w === 1) {
            world.setStorm(true);
            world.setThundering(true);
        }
        else {
            world.setStorm(false);
            world.setThundering(false);
        }
    }
    World.setWeather = setWeather;
    function isThundering(world) {
        return world?.isThundering ? world.isThundering() : false;
    }
    World.isThundering = isThundering;
    function setThundering(world, v) {
        if (world && world.setThundering)
            world.setThundering(v);
    }
    World.setThundering = setThundering;
    function hasStorm(world) {
        return world?.hasStorm ? world.hasStorm() : false;
    }
    World.hasStorm = hasStorm;
    function setStorm(world, v) {
        if (world && world.setStorm)
            world.setStorm(v);
    }
    World.setStorm = setStorm;
    function getDifficulty(world) {
        return world?.getDifficulty ? world.getDifficulty() : 'NORMAL';
    }
    World.getDifficulty = getDifficulty;
    function setDifficulty(world, d) {
        if (world && world.setDifficulty)
            world.setDifficulty(d);
    }
    World.setDifficulty = setDifficulty;
    function getSpawnLocation(world) {
        return world?.getSpawnLocation ? world.getSpawnLocation() : null;
    }
    World.getSpawnLocation = getSpawnLocation;
    function setSpawnLocation(world, loc) {
        if (world && world.setSpawnLocation)
            world.setSpawnLocation(loc);
    }
    World.setSpawnLocation = setSpawnLocation;
    function getPlayers(world) {
        return world?.getPlayers ? world.getPlayers() : [];
    }
    World.getPlayers = getPlayers;
    function createExplosion(world, loc, power) {
        if (loc && world)
            world.createExplosion(loc, power);
    }
    World.createExplosion = createExplosion;
    function strikeLightning(world, loc) {
        if (loc && world)
            world.strikeLightning(loc);
    }
    World.strikeLightning = strikeLightning;
})(World || (World = {}));
export var Server;
(function (Server) {
    function broadcast(message) {
        api.broadcast(message);
    }
    Server.broadcast = broadcast;
    function executeCommand(cmd) {
        api.executeCommand(cmd);
        return true;
    }
    Server.executeCommand = executeCommand;
    function getOnlinePlayers() {
        return Player.getAll();
    }
    Server.getOnlinePlayers = getOnlinePlayers;
    function getMaxPlayers() {
        return api.getMaxPlayers ? api.getMaxPlayers() : Bukkit.getMaxPlayers();
    }
    Server.getMaxPlayers = getMaxPlayers;
    function getMotd() {
        return api.getMotd ? api.getMotd() : '';
    }
    Server.getMotd = getMotd;
    function getVersion() {
        return api.getServerVersion ? api.getServerVersion() : Bukkit.getVersion();
    }
    Server.getVersion = getVersion;
    function getWorld(name) {
        const w = api.getWorld(name);
        return wrapBukkitWorld(w);
    }
    Server.getWorld = getWorld;
    function getWorlds() {
        return World.getAll();
    }
    Server.getWorlds = getWorlds;
    function setMotd(motd) {
    }
    Server.setMotd = setMotd;
    function getTime() {
        return 0;
    }
    Server.getTime = getTime;
    function setTime(t) {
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
        try {
            if (typeof pluginInfo !== 'undefined')
                return pluginInfo.name || 'RosettaPlugin';
        }
        catch (e) { }
        return 'RosettaPlugin';
    }
    Server.getPluginName = getPluginName;
    function getPluginVersion() {
        try {
            if (typeof pluginInfo !== 'undefined')
                return pluginInfo.version || '0.1.0';
        }
        catch (e) { }
        return '0.1.0';
    }
    Server.getPluginVersion = getPluginVersion;
})(Server || (Server = {}));
export var Scheduler;
(function (Scheduler) {
    function delay(ticks, callback) {
        const task = api.runTaskLater(ticks, callback);
        return { cancel: () => api.cancelTask(task), isCancelled: () => false };
    }
    Scheduler.delay = delay;
    function interval(ticks, callback) {
        const task = api.runTaskTimer(ticks, ticks, callback);
        return { cancel: () => api.cancelTask(task), isCancelled: () => false };
    }
    Scheduler.interval = interval;
    function run(callback) {
        const task = api.runTask(callback);
        return { cancel: () => api.cancelTask(task), isCancelled: () => false };
    }
    Scheduler.run = run;
    function runAsync(callback) {
        const task = api.runTaskAsync(callback);
        return { cancel: () => api.cancelTask(task), isCancelled: () => false };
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
        const gui = api.createGUI(title, 3);
        const buttons = [];
        return {
            setTitle: (t) => { /* inventory title set during creation */ return gui; },
            setContent: (c) => gui,
            addButton: (text, image) => {
                const item = api.createItemStack(Material.PAPER);
                api.setItemDisplayName(item, text);
                const slot = buttons.length;
                gui.setItem(slot, item);
                buttons.push({ text });
                return gui;
            },
            show: (player, cb) => {
                const raw = player?.raw ?? player;
                gui.onClick((event) => {
                    const slot = event.getSlot();
                    if (slot >= 0 && slot < buttons.length) {
                        cb(wrapPlayer(raw), slot);
                    }
                });
                gui.open(raw);
            },
        };
    }
    GUI.createSimple = createSimple;
    function createCustom(title) {
        return {
            setTitle: () => { },
            addLabel: () => { },
            addInput: () => { },
            addSwitch: () => { },
            addDropdown: () => { },
            addSlider: () => { },
            addStepSlider: () => { },
            show: () => api.logWarning('[Rosetta] CustomForm not fully supported on MC-JS'),
        };
    }
    GUI.createCustom = createCustom;
})(GUI || (GUI = {}));
export var Database;
(function (Database) {
    function open(path) {
        return {
            get: (key) => null,
            set: (key, value) => false,
            'delete': (key) => false,
            del: (key) => false,
            listKeys: () => [],
            close: () => { },
        };
    }
    Database.open = open;
})(Database || (Database = {}));
export var File;
(function (File) {
    function read(p) {
        try {
            if (api.loadTextFile)
                return api.loadTextFile(p);
            if (api.loadJsonFile)
                return api.loadJsonFile(p);
        }
        catch (e) { }
        return null;
    }
    File.read = read;
    function write(p, content) {
        try {
            if (api.saveTextFile) {
                api.saveTextFile(p, content);
                return true;
            }
        }
        catch (e) { }
        return false;
    }
    File.write = write;
    function append(p, content) {
        const existing = read(p) || '';
        return write(p, existing + content);
    }
    File.append = append;
    function exists(p) {
        try {
            if (api.textFileExists)
                return api.textFileExists(p);
            if (api.yamlFileExists)
                return api.yamlFileExists(p);
        }
        catch (e) { }
        return false;
    }
    File.exists = exists;
    function remove(p) {
        try {
            if (api['deleteTextFile']) {
                api['deleteTextFile'](p);
                return true;
            }
        }
        catch (e) { }
        return false;
    }
    File.remove = remove;
    function isDirectory(p) {
        return false;
    }
    File.isDirectory = isDirectory;
    function list(p) {
        return [];
    }
    File.list = list;
    function createDirectory(p) {
        return false;
    }
    File.createDirectory = createDirectory;
})(File || (File = {}));
export var Network;
(function (Network) {
    function httpGet(url) {
        try {
            return api.httpGet(url);
        }
        catch (e) {
            return null;
        }
    }
    Network.httpGet = httpGet;
    function httpPost(url, data) {
        try {
            return api.httpPost(url, data);
        }
        catch (e) {
            return null;
        }
    }
    Network.httpPost = httpPost;
    function httpGetAsync(url, callback) {
        try {
            const result = api.httpGet(url);
            callback(result, null);
        }
        catch (e) {
            callback(null, String(e));
        }
    }
    Network.httpGetAsync = httpGetAsync;
    function httpPostAsync(url, data, callback) {
        try {
            const result = api.httpPost(url, data);
            callback(result, null);
        }
        catch (e) {
            callback(null, String(e));
        }
    }
    Network.httpPostAsync = httpPostAsync;
})(Network || (Network = {}));
export var Logger;
(function (Logger) {
    function info(...args) {
        api.logInfo(args.map(String).join(' '));
    }
    Logger.info = info;
    function warn(...args) {
        api.logWarning(args.map(String).join(' '));
    }
    Logger.warn = warn;
    function error(...args) {
        api.logError(args.map(String).join(' '));
    }
    Logger.error = error;
    function debug(...args) {
        api.logInfo('[DEBUG] ' + args.map(String).join(' '));
    }
    Logger.debug = debug;
    function setTitle(title) {
    }
    Logger.setTitle = setTitle;
})(Logger || (Logger = {}));
export var Color;
(function (Color) {
    function translate(text) {
        return api.colorize(text);
    }
    Color.translate = translate;
    function strip(text) {
        return api.stripColor(text);
    }
    Color.strip = strip;
})(Color || (Color = {}));
export var Utils;
(function (Utils) {
    function parseJson(text) {
        return JSON.parse(text);
    }
    Utils.parseJson = parseJson;
    function toJson(data, pretty) {
        return JSON.stringify(data, null, pretty ? 2 : undefined);
    }
    Utils.toJson = toJson;
    function md5(text) {
        return api.md5 ? api.md5(text) : '';
    }
    Utils.md5 = md5;
    function sha1(text) {
        return api.sha256 ? api.sha256(text) : '';
    }
    Utils.sha1 = sha1;
    function base64Encode(text) {
        return api.base64Encode ? api.base64Encode(text) : '';
    }
    Utils.base64Encode = base64Encode;
    function base64Decode(text) {
        return api.base64Decode ? api.base64Decode(text) : '';
    }
    Utils.base64Decode = base64Decode;
    function randomInt(min, max) {
        return api.randomInt ? api.randomInt(min, max) : Math.floor(Math.random() * (max - min + 1)) + min;
    }
    Utils.randomInt = randomInt;
    function format(template, ...args) {
        return api.format ? api.format(template, ...args) : template.replace(/{(\d+)}/g, (m, i) => String(args[i] ?? m));
    }
    Utils.format = format;
})(Utils || (Utils = {}));
export { BukkitPlayerWrapper as PlayerClass, BukkitItemWrapper as ItemClass, };
