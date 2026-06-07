declare namespace api {
  // Command
  function registerCommand(name: string, executor: (sender: any, args: string[]) => boolean | void): void;
  function registerCommand(name: string, description: string, usage: string, executor: (sender: any, args: string[]) => boolean | void): void;
  function registerCommand(name: string, description: string, usage: string, executor: (sender: any, args: string[]) => boolean | void, tabCompleter: (sender: any, args: string[]) => string[]): void;

  // Event
  function registerEvent(eventClass: string | any, handler: (event: any) => void, priority?: string): void;

  // Scheduler
  function runTask(task: () => void): any;
  function runTaskLater(delay: number, task: () => void): any;
  function runTaskTimer(delay: number, period: number, task: () => void): any;
  function runTaskAsync(task: () => void): any;
  function runTaskLaterAsync(delay: number, task: () => void): any;
  function cancelTask(task: any): void;

  // Player
  function getPlayer(name: string): any | null;
  function getPlayerExact(name: string): any | null;
  function getPlayerByUUID(uuid: string): any | null;
  function getOnlinePlayers(): any[];
  function isPlayerOnline(player: any): boolean;
  function sendMessage(sender: any, message: string): void;
  function broadcast(message: string): void;
  function broadcast(message: string, permission: string): void;
  function kickPlayer(player: any, reason: string): void;
  function setGameMode(player: any, mode: any): void;
  function getGameMode(player: any): any;
  function teleport(player: any, location: any): void;
  function setHealth(player: any, health: number): void;
  function getHealth(player: any): number;
  function getMaxHealth(player: any): number;
  function damage(player: any, damage: number): void;
  function setFoodLevel(player: any, level: number): void;
  function getFoodLevel(player: any): number;
  function setSaturation(player: any, saturation: number): void;
  function getSaturation(player: any): number;
  function giveItem(player: any, item: any): void;
  function clearInventory(player: any): void;
  function setLevel(player: any, level: number): void;
  function getLevel(player: any): number;
  function getExp(player: any): number;
  function setExp(player: any, exp: number): void;
  function giveExp(player: any, amount: number): void;
  function hasPermission(sender: any, permission: string): boolean;
  function isOp(player: any): boolean;
  function setOp(player: any, op: boolean): void;
  function getPlayerPing(player: any): number;
  function getPlayerLocale(player: any): string;
  function isPlayerSleeping(player: any): boolean;
  function isPlayerSneaking(player: any): boolean;
  function isPlayerSprinting(player: any): boolean;
  function setPlayerSneaking(player: any, sneaking: boolean): void;
  function setPlayerSprinting(player: any, sprinting: boolean): void;
  function sendTitle(player: any, title: string, subtitle?: string): void;
  function sendActionBar(player: any, message: string): void;
  function getItemInMainHand(player: any): any;
  function setItemInMainHand(player: any, item: any): void;
  function getItemInOffHand(player: any): any;
  function setItemInOffHand(player: any, item: any): void;

  // Item
  function createItemStack(material: any, amount?: number): any;
  function setItemDisplayName(item: any, name: string): any;
  function setItemLore(item: any, lore: string[]): any;
  function addEnchantment(item: any, enchantment: string, level: number): void;
  function getEnchantments(item: any): Record<string, number>;

  // Block
  function getBlock(location: any): any;
  function getBlockAt(world: any, x: number, y: number, z: number): any;
  function setBlockType(location: any, material: any): void;
  function breakBlock(location: any): void;
  function getBlockType(location: any): any;

  // Entity
  function spawnEntity(location: any, entityType: any): any;
  function getNearbyEntities(location: any, x: number, y: number, z: number): any[];
  function setEntityCustomName(entity: any, name: string): void;
  function teleportEntity(entity: any, location: any): void;
  function removeEntity(entity: any): void;
  function getEntityLocation(entity: any): any;
  function setEntityVelocity(entity: any, velocity: any): void;
  function isEntityOnGround(entity: any): boolean;

  // World
  function getWorld(name: string): any | null;
  function getWorlds(): any[];
  function getWorldTime(world: any): number;
  function setWorldTime(world: any, time: number): void;
  function isThundering(world: any): boolean;
  function setThundering(world: any, thundering: boolean): void;
  function hasStorm(world: any): boolean;
  function setStorm(world: any, storm: boolean): void;
  function getWorldDifficulty(world: any): string;
  function setWorldDifficulty(world: any, difficulty: string): void;
  function getWorldSpawnLocation(world: any): any;
  function setWorldSpawnLocation(world: any, location: any): void;
  function createExplosion(location: any, power: number): void;
  function strikeLightning(location: any): void;

  // Sound & Particle
  function playSound(locationOrPlayer: any, sound: any, volume: number, pitch: number): void;
  function spawnParticle(location: any, particle: any, count: number): void;

  // GUI
  function createGUI(title: string, rows: number): InventoryGUI;
  function createCustomInventory(size: number, title: string): any;
  function setInventoryItem(inv: any, slot: number, item: any): void;
  function getInventoryItem(inv: any, slot: number): any;

  // Database (SQLite)
  function createTable(dbName: string, tableName: string, columns: Record<string, string>): void;
  function insertData(dbName: string, tableName: string, data: Record<string, any>): void;
  function querySQL(dbName: string, sql: string): any[];
  function executeSQL(dbName: string, sql: string): void;
  function countRows(dbName: string, tableName: string): number;

  // File I/O
  function saveYamlFile(fileName: string, data: any): void;
  function loadYamlFile(fileName: string): any;
  function yamlFileExists(fileName: string): boolean;
  function deleteYamlFile(fileName: string): void;
  function saveJsonFile(fileName: string, content: any): void;
  function loadJsonFile(fileName: string): string;
  function jsonFileExists(fileName: string): boolean;
  function saveTextFile(fileName: string, content: string): void;
  function loadTextFile(fileName: string): string;

  // Network
  function httpGet(url: string): string;
  function httpPost(url: string, data: string): string;

  // Utility
  function executeCommand(command: string): void;
  function colorize(text: string): string;
  function stripColor(text: string): string;
  function getMCJSVersion(): string;
  function getServerVersion(): string;
  function getBukkitVersion(): string;
  function getMaxPlayers(): number;
  function getMotd(): string;
  function isPluginEnabled(name: string): boolean;
  function getPlugin(name: string): any;
  function logInfo(message: string): void;
  function logWarning(message: string): void;
  function logError(message: string): void;
  function randomInt(min: number, max: number): number;
  function randomDouble(min: number, max: number): number;
  function randomBoolean(): boolean;
  function base64Encode(input: string): string;
  function base64Decode(input: string): string;
  function md5(input: string): string;
  function sha256(input: string): string;
  function getCurrentTimeMillis(): number;
  function format(formatStr: string, ...args: any[]): string;
  function isPlayer(sender: any): boolean;
  function getPlayerFromSender(sender: any): any | null;
  function getDistance(loc1: any, loc2: any): number;
}

interface InventoryGUI {
  setItem(slot: number, item: any, clickHandler?: (event: any) => void): InventoryGUI;
  setItems(start: number, end: number, item: any): InventoryGUI;
  fill(item: any): InventoryGUI;
  fillBorders(item: any): InventoryGUI;
  setBackground(item: any): InventoryGUI;
  onClick(handler: (event: any) => void): InventoryGUI;
  onClose(handler: (event: any) => void): InventoryGUI;
  setAllowItemRemoval(allowed: boolean): InventoryGUI;
  build(): any;
  buildAndOpen(player: any): any;
  open(player: any): any;
}

interface PluginInfo {
  name: string;
  version: string;
  author: string;
  description: string;
  [key: string]: any;
}

declare var pluginInfo: PluginInfo;
declare function onEnable(): void;
declare function onDisable(): void;

declare var server: any;
declare var plugin: any;
declare var Bukkit: any;
declare var scheduler: any;
declare var Java: any;

// Bukkit classes are available as globals in Rhino scope.
