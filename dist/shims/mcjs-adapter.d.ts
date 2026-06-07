declare class BukkitPlayerWrapper {
    private _p;
    constructor(p: any);
    getName(): string;
    getXuid(): string | null;
    getUUID(): string | null;
    isOP(): boolean;
    sendMessage(msg: string): void;
    kick(reason?: string): void;
    teleport(loc: any): boolean;
    getHealth(): number;
    setHealth(hp: number): void;
    getMaxHealth(): number;
    getFoodLevel(): number;
    setFoodLevel(v: number): void;
    getSaturation(): number;
    setSaturation(v: number): void;
    getGameMode(): number;
    setGameMode(mode: number): void;
    giveItem(item: any): boolean;
    getInventory(): any;
    getHand(): any;
    getOffHand(): any;
    getArmor(): any;
    getEnderChest(): any;
    clearInventory(): void;
    getLevel(): number;
    setLevel(v: number): void;
    getExp(): number;
    setExp(v: number): void;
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
    getWorld(): any;
    getLocation(): any;
    getCompassTarget(): any;
    setCompassTarget(loc: any): void;
    get raw(): any;
}
declare class BukkitItemWrapper {
    private _item;
    constructor(item: any);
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
    getMaxDamage(): number;
    isNull(): boolean;
    clone(): any;
    getNbt(): Record<string, any> | null;
    setNbt(nbt: Record<string, any>): void;
    get raw(): any;
}
export declare namespace Event {
    function listen(event: string, handler: (ctx: any) => void): boolean;
}
export declare namespace Command {
    function register(name: string, description: string, executor: (ctx: any) => number | void): boolean;
}
export declare namespace Player {
    function get(name: string): any;
    function getExact(name: string): any;
    function getAll(): any[];
    function isOnline(name: string): boolean;
    function broadcast(message: string): void;
    function sendMessage(player: any, message: string): void;
    function kick(player: any, reason?: string): void;
    function teleport(player: any, loc: any): boolean;
    function getHealth(player: any): number;
    function setHealth(player: any, hp: number): void;
    function getMaxHealth(player: any): number;
    function getFoodLevel(player: any): number;
    function setFoodLevel(player: any, v: number): void;
    function getSaturation(player: any): number;
    function setSaturation(player: any, v: number): void;
    function getGameMode(player: any): number;
    function setGameMode(player: any, mode: number): void;
    function giveItem(player: any, item: any): boolean;
    function clearInventory(player: any): void;
    function getHand(player: any): any;
    function getOffHand(player: any): any;
    function getLevel(player: any): number;
    function setLevel(player: any, v: number): void;
    function getExp(player: any): number;
    function setExp(player: any, v: number): void;
    function getPing(player: any): number;
    function getLocale(player: any): string;
    function isSneaking(player: any): boolean;
    function isSprinting(player: any): boolean;
    function isSleeping(player: any): boolean;
    function isFlying(player: any): boolean;
    function isCreative(player: any): boolean;
    function isSurvival(player: any): boolean;
    function isSpectator(player: any): boolean;
    function isAdventure(player: any): boolean;
    function isOP(player: any): boolean;
    function setCompassTarget(player: any, loc: any): void;
    function getCompassTarget(player: any): any;
}
export declare namespace Item {
    function create(type: string, amount?: number): any;
    function getType(item: any): string;
    function setType(item: any, type: string): void;
    function getAmount(item: any): number;
    function setAmount(item: any, n: number): void;
    function getDisplayName(item: any): string | null;
    function setDisplayName(item: any, name: string): void;
    function getLore(item: any): string[];
    function setLore(item: any, lines: string[]): void;
    function getDamage(item: any): number;
    function setDamage(item: any, d: number): void;
}
export declare namespace Block {
    function get(world: any, x: number, y: number, z: number): any;
    function set(world: any, x: number, y: number, z: number, type: string): void;
    function getType(block: any): string;
    function breakBlock(block: any, drop?: boolean): void;
    function getNbt(block: any): Record<string, any> | null;
}
export declare namespace World {
    function get(name: string): any;
    function getAll(): any[];
    function getTime(world: any): number;
    function setTime(world: any, t: number): void;
    function getWeather(world: any): number;
    function setWeather(world: any, w: number): void;
    function isThundering(world: any): boolean;
    function setThundering(world: any, v: boolean): void;
    function hasStorm(world: any): boolean;
    function setStorm(world: any, v: boolean): void;
    function getDifficulty(world: any): string;
    function setDifficulty(world: any, d: string): void;
    function getSpawnLocation(world: any): any;
    function setSpawnLocation(world: any, loc: any): void;
    function getPlayers(world: any): any[];
    function createExplosion(world: any, loc: any, power: number): void;
    function strikeLightning(world: any, loc: any): void;
}
export declare namespace Server {
    function broadcast(message: string): void;
    function executeCommand(cmd: string): boolean;
    function getOnlinePlayers(): any[];
    function getMaxPlayers(): number;
    function getMotd(): string;
    function getVersion(): string;
    function getWorld(name: string): any;
    function getWorlds(): any[];
    function setMotd(motd: string): void;
    function getTime(): number;
    function setTime(t: number): void;
    function onEnable(callback: () => void): void;
    function onDisable(callback: () => void): void;
    function getPluginName(): string;
    function getPluginVersion(): string;
}
export declare namespace Scheduler {
    function delay(ticks: number, callback: () => void): any;
    function interval(ticks: number, callback: () => void): any;
    function run(callback: () => void): any;
    function runAsync(callback: () => void): any;
    function cancel(task: any): void;
}
export declare namespace GUI {
    function createSimple(title: string, content: string): any;
    function createCustom(title: string): any;
}
export declare namespace Database {
    function open(path: string): any;
}
export declare namespace File {
    function read(p: string): string | null;
    function write(p: string, content: string): boolean;
    function append(p: string, content: string): boolean;
    function exists(p: string): boolean;
    function remove(p: string): boolean;
    function isDirectory(p: string): boolean;
    function list(p: string): string[];
    function createDirectory(p: string): boolean;
}
export declare namespace Network {
    function httpGet(url: string): string | null;
    function httpPost(url: string, data: string): string | null;
    function httpGetAsync(url: string, callback: (data: string | null, err: string | null) => void): void;
    function httpPostAsync(url: string, data: string, callback: (data: string | null, err: string | null) => void): void;
}
export declare namespace Logger {
    function info(...args: any[]): void;
    function warn(...args: any[]): void;
    function error(...args: any[]): void;
    function debug(...args: any[]): void;
    function setTitle(title: string): void;
}
export declare namespace Color {
    function translate(text: string): string;
    function strip(text: string): string;
}
export declare namespace Utils {
    function parseJson(text: string): any;
    function toJson(data: any, pretty?: boolean): string;
    function md5(text: string): string;
    function sha1(text: string): string;
    function base64Encode(text: string): string;
    function base64Decode(text: string): string;
    function randomInt(min: number, max: number): number;
    function format(template: string, ...args: any[]): string;
}
export { BukkitPlayerWrapper as PlayerClass, BukkitItemWrapper as ItemClass, };
