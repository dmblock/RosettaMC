export interface PlayerLike {
  getName(): string;
  getXuid(): string | null;
  getUUID(): string | null;
  isOP(): boolean;
  sendMessage(msg: string): void;
  kick(reason?: string): void;
  teleport(loc: Location): boolean;
  getHealth(): number;
  setHealth(hp: number): void;
  getMaxHealth(): number;
  getFoodLevel(): number;
  setFoodLevel(v: number): void;
  getSaturation(): number;
  setSaturation(v: number): void;
  getGameMode(): number;
  setGameMode(mode: number): void;
  giveItem(item: ItemStack): boolean;
  getInventory(): Inventory;
  getHand(): ItemStack | null;
  getOffHand(): ItemStack | null;
  getArmor(): Inventory;
  getEnderChest(): Inventory;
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
  getWorld(): WorldLike;
  getLocation(): Location;
  getCompassTarget(): Location;
  setCompassTarget(loc: Location): void;
}

export interface ItemStack {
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
  clone(): ItemStack;
  getNbt(): Record<string, any> | null;
  setNbt(nbt: Record<string, any>): void;
}

export interface Inventory {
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

export interface BlockLike {
  getType(): string;
  getX(): number;
  getY(): number;
  getZ(): number;
  getWorld(): WorldLike;
  break(drop?: boolean): void;
  getNbt(): Record<string, any> | null;
  hasContainer(): boolean;
  getContainer(): Inventory | null;
}

export interface WorldLike {
  getName(): string;
  getTime(): number;
  setTime(t: number): void;
  getFullTime(): number;
  setFullTime(t: number): void;
  isThundering(): boolean;
  setThundering(v: boolean): void;
  hasStorm(): boolean;
  setStorm(v: boolean): void;
  getDifficulty(): string;
  setDifficulty(d: string): void;
  getSpawnLocation(): Location;
  setSpawnLocation(loc: Location): void;
  getEnvironment(): string;
  getSeed(): number;
  getMaxHeight(): number;
  getPlayers(): PlayerLike[];
  getEntities(): EntityLike[];
}

export interface EntityLike {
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
  setMaxHealth(hp: number): void;
  hurt(damage: number): boolean;
  heal(amount: number): boolean;
  isOnGround(): boolean;
  isOnFire(): boolean;
  setOnFire(ticks: number): void;
  getNbt(): Record<string, any> | null;
  setNbt(nbt: Record<string, any>): void;
  addTag(tag: string): boolean;
  hasTag(tag: string): boolean;
  removeTag(tag: string): boolean;
  getAllTags(): string[];
  distanceTo(other: EntityLike): number;
}

export interface Location {
  getX(): number;
  getY(): number;
  getZ(): number;
  getWorld(): WorldLike;
  getYaw(): number;
  getPitch(): number;
  distanceTo(other: Location): number;
  add(x: number, y: number, z: number): Location;
}

export interface Task {
  cancel(): void;
  isCancelled(): boolean;
}

export interface SimpleForm {
  setTitle(title: string): SimpleForm;
  setContent(content: string): SimpleForm;
  addButton(text: string, image?: string): SimpleForm;
  show(player: PlayerLike, callback: (player: PlayerLike, index: number) => void): void;
}

export interface CustomForm {
  setTitle(title: string): CustomForm;
  addLabel(text: string): CustomForm;
  addInput(title: string, placeholder?: string, defaultValue?: string): CustomForm;
  addSwitch(title: string, defaultValue?: boolean): CustomForm;
  addDropdown(title: string, options: string[], defaultIndex?: number): CustomForm;
  addSlider(title: string, min: number, max: number, step?: number, defaultVal?: number): CustomForm;
  addStepSlider(title: string, steps: string[], defaultIndex?: number): CustomForm;
  show(player: PlayerLike, callback: (player: PlayerLike, results: Record<string, any>) => void): void;
}

export interface DatabaseConnection {
  get(key: string): string | null;
  set(key: string, value: string): boolean;
  del(key: string): boolean;
  listKeys(): string[];
  close(): void;
}

export interface EventContext {
  getPlayer(): PlayerLike | null;
  getEntity(): EntityLike | null;
  getBlock(): BlockLike | null;
  getWorld(): WorldLike | null;
  setCancelled(v: boolean): void;
  isCancelled(): boolean;
  get(name: string): any;
}

export interface CommandContext {
  sender: PlayerLike | null;
  args: string[];
  isPlayer(): boolean;
  isConsole(): boolean;
  getPlayer(): PlayerLike | null;
  reply(msg: string): void;
}

export namespace Event {
  function listen(event: string, handler: (ctx: EventContext) => void): boolean;
}

export namespace Command {
  function register(name: string, description: string, executor: (ctx: CommandContext) => number | void): boolean;
}

export namespace Player {
  function get(name: string): PlayerLike | null;
  function getExact(name: string): PlayerLike | null;
  function getAll(): PlayerLike[];
  function isOnline(name: string): boolean;
  function broadcast(message: string): void;
  function sendMessage(player: PlayerLike, message: string): void;
  function kick(player: PlayerLike, reason?: string): void;
  function teleport(player: PlayerLike, loc: Location): boolean;
  function getHealth(player: PlayerLike): number;
  function setHealth(player: PlayerLike, hp: number): void;
  function getMaxHealth(player: PlayerLike): number;
  function getFoodLevel(player: PlayerLike): number;
  function setFoodLevel(player: PlayerLike, v: number): void;
  function getSaturation(player: PlayerLike): number;
  function setSaturation(player: PlayerLike, v: number): void;
  function getGameMode(player: PlayerLike): number;
  function setGameMode(player: PlayerLike, mode: number): void;
  function giveItem(player: PlayerLike, item: ItemStack): boolean;
  function clearInventory(player: PlayerLike): void;
  function getHand(player: PlayerLike): ItemStack | null;
  function getOffHand(player: PlayerLike): ItemStack | null;
  function getLevel(player: PlayerLike): number;
  function setLevel(player: PlayerLike, v: number): void;
  function getExp(player: PlayerLike): number;
  function setExp(player: PlayerLike, v: number): void;
  function getPing(player: PlayerLike): number;
  function getLocale(player: PlayerLike): string;
  function isSneaking(player: PlayerLike): boolean;
  function isSprinting(player: PlayerLike): boolean;
  function isSleeping(player: PlayerLike): boolean;
  function isFlying(player: PlayerLike): boolean;
  function isCreative(player: PlayerLike): boolean;
  function isSurvival(player: PlayerLike): boolean;
  function isSpectator(player: PlayerLike): boolean;
  function isAdventure(player: PlayerLike): boolean;
  function isOP(player: PlayerLike): boolean;
  function setCompassTarget(player: PlayerLike, loc: Location): void;
  function getCompassTarget(player: PlayerLike): Location;
  function teleport(player: PlayerLike, loc: Location): boolean;
}

export namespace Item {
  function create(type: string, amount?: number): ItemStack;
  function getType(item: ItemStack): string;
  function setType(item: ItemStack, type: string): void;
  function getAmount(item: ItemStack): number;
  function setAmount(item: ItemStack, n: number): void;
  function getDisplayName(item: ItemStack): string | null;
  function setDisplayName(item: ItemStack, name: string): void;
  function getLore(item: ItemStack): string[];
  function setLore(item: ItemStack, lines: string[]): void;
  function getDamage(item: ItemStack): number;
  function setDamage(item: ItemStack, d: number): void;
}

export namespace Block {
  function get(world: WorldLike, x: number, y: number, z: number): BlockLike;
  function set(world: WorldLike, x: number, y: number, z: number, type: string): void;
  function getType(block: BlockLike): string;
  function breakBlock(block: BlockLike, drop?: boolean): void;
  function getNbt(block: BlockLike): Record<string, any> | null;
}

export namespace World {
  function get(name: string): WorldLike | null;
  function getAll(): WorldLike[];
  function getTime(world: WorldLike): number;
  function setTime(world: WorldLike, t: number): void;
  function getWeather(world: WorldLike): number;
  function setWeather(world: WorldLike, w: number): void;
  function isThundering(world: WorldLike): boolean;
  function setThundering(world: WorldLike, v: boolean): void;
  function hasStorm(world: WorldLike): boolean;
  function setStorm(world: WorldLike, v: boolean): void;
  function getDifficulty(world: WorldLike): string;
  function setDifficulty(world: WorldLike, d: string): void;
  function getSpawnLocation(world: WorldLike): Location;
  function setSpawnLocation(world: WorldLike, loc: Location): void;
  function getPlayers(world: WorldLike): PlayerLike[];
  function createExplosion(world: WorldLike, loc: Location, power: number): void;
  function strikeLightning(world: WorldLike, loc: Location): void;
}

export namespace Server {
  function broadcast(message: string): void;
  function executeCommand(cmd: string): boolean;
  function getOnlinePlayers(): PlayerLike[];
  function getMaxPlayers(): number;
  function getMotd(): string;
  function getVersion(): string;
  function getWorld(name: string): WorldLike | null;
  function getWorlds(): WorldLike[];
  function setMotd(motd: string): void;
  function getTime(): number;
  function setTime(t: number): void;
  function onEnable(callback: () => void): void;
  function onDisable(callback: () => void): void;
  function getPluginName(): string;
  function getPluginVersion(): string;
}

export namespace Scheduler {
  function delay(ticks: number, callback: () => void): Task;
  function interval(ticks: number, callback: () => void): Task;
  function run(callback: () => void): Task;
  function runAsync(callback: () => void): Task;
  function cancel(task: Task): void;
}

export namespace GUI {
  function createSimple(title: string, content: string): SimpleForm;
  function createCustom(title: string): CustomForm;
}

export namespace Database {
  function open(path: string): DatabaseConnection;
}

export namespace File {
  function read(path: string): string | null;
  function write(path: string, content: string): boolean;
  function append(path: string, content: string): boolean;
  function exists(path: string): boolean;
  function remove(path: string): boolean;
  function isDirectory(path: string): boolean;
  function list(path: string): string[];
  function createDirectory(path: string): boolean;
}

export namespace Network {
  function httpGet(url: string): string | null;
  function httpPost(url: string, data: string): string | null;
  function httpGetAsync(url: string, callback: (data: string | null, err: string | null) => void): void;
  function httpPostAsync(url: string, data: string, callback: (data: string | null, err: string | null) => void): void;
}

export namespace Logger {
  function info(...args: any[]): void;
  function warn(...args: any[]): void;
  function error(...args: any[]): void;
  function debug(...args: any[]): void;
  function setTitle(title: string): void;
}

export namespace Color {
  function translate(text: string): string;
  function strip(text: string): string;
}

export namespace Utils {
  function parseJson(text: string): any;
  function toJson(data: any, pretty?: boolean): string;
  function md5(text: string): string;
  function sha1(text: string): string;
  function base64Encode(text: string): string;
  function base64Decode(text: string): string;
  function randomInt(min: number, max: number): number;
  function format(template: string, ...args: any[]): string;
}
