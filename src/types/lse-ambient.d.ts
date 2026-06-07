declare namespace mc {
  function runcmd(cmd: string): boolean;
  function runcmdEx(cmd: string): { success: boolean; output: string };
  function broadcast(msg: string, type?: number): boolean;
  function listen(event: string, callback: (...args: any[]) => boolean | void): boolean;
  function newCommand(name: string, desc: string, perm?: number): CommandObject;
  function getPlayer(info: string): LsePlayer | null;
  function getOnlinePlayers(): LsePlayer[];
  function getAllEntities(): LseEntity[];
  function getEntity(id: number): LseEntity | null;
  function newItem(name: string, count: number): LseItem | null;
  function spawnMob(name: string, pos: any): LseEntity | null;
  function getBlock(pos: any): LseBlock | null;
  function setBlock(pos: any, name: string, tileData?: number): boolean;
  function explode(pos: any, radius: number, isDestroy: boolean, isFire: boolean): boolean;
  function newSimpleForm(): LseSimpleForm;
  function newCustomForm(): LseCustomForm;
  function newIntPos(x: number, y: number, z: number, dim?: number): IntPos;
  function newFloatPos(x: number, y: number, z: number, dim?: number): FloatPos;
  function getTime(): number;
  function setTime(time: number): void;
  function getWeather(): number;
  function setWeather(weather: number): void;
  function getBDSVersion(): string;
  function getServerProtocolVersion(): number;
  function setMotd(motd: string): boolean;
  function getDisplayObjective(slot: string): LseObjective | null;
  function getScoreObjective(name: string): LseObjective | null;
  function newScoreObjective(name: string, displayName: string): LseObjective | null;
  function getAllScoreObjectives(): LseObjective[];
  function removeScoreObjective(obj: LseObjective): boolean;
  function clearDisplayObjective(slot: string): boolean;
  function spawnParticle(pos: any, type: string): boolean;
  function setMaxPlayers(num: number): void;
}

interface CommandObject {
  name: string;
  registered: boolean;
  setEnum(name: string, values: string[]): void;
  setAlias(aliases: string[]): void;
  mandatory(name: string, type: any, enumName?: string): void;
  optional(name: string, type: any, enumName?: string): void;
  overload(...enums: string[]): void;
  setCallback(callback: (cmd: any, origin: CommandOrigin, output: CommandOutput, results: Record<string, any>) => void): void;
  setup(): void;
  setSoftEnum(name: string, values: string[]): void;
  addSoftEnumValues(name: string, values: string[]): void;
  removeSoftEnumValues(name: string, values: string[]): void;
  getSoftEnumValues(name: string): string[];
  getSoftEnumNames(): string[];
}

interface CommandOrigin {
  getOriginType(): number;
  getOriginTypeName(): string;
  getOriginName(): string;
  getBlockPosition(): IntPos;
  getPosition(): FloatPos;
  getEntity(): LseEntity | null;
  getPlayer(): LsePlayer | null;
  getNbt(): NbtCompound;
}

interface CommandOutput {
  empty(): boolean;
  getSuccessCount(): number;
  success(msg: string): void;
  error(msg: string): void;
  addMessage(msg: string): void;
  send(): void;
}

declare namespace PermType {
  const Any = 0;
  const GameMasters = 1;
  const Admin = 2;
  const HostPlayer = 3;
  const Console = 4;
  const Internal = 5;
}

declare namespace ParamType {
  const Int: any;
  const Bool: any;
  const Float: any;
  const String: any;
  const Enum: any;
  const SoftEnum: any;
  const Player: any;
  const Actor: any;
  const BlockPos: any;
  const Vec3: any;
  const RawText: any;
  const Message: any;
  const JsonValue: any;
  const Item: any;
  const Block: any;
  const Effect: any;
  const Dimension: any;
}

interface IntPos {
  x: number;
  y: number;
  z: number;
  dim: number;
  dimId: number;
}

interface FloatPos {
  x: number;
  y: number;
  z: number;
  dim: number;
  dimId: number;
}

interface DirectionAngle {
  pitch: number;
  yaw: number;
  toFacing(): number;
}

interface LsePlayer {
  name: string;
  pos: FloatPos;
  feetPos: FloatPos;
  blockPos: IntPos;
  realName: string;
  xuid: string;
  uuid: string;
  permLevel: number;
  gameMode: number;
  health: number;
  maxHealth: number;
  speed: number;
  direction: DirectionAngle;
  uniqueId: number;
  runtimeId: number;
  langCode: string;
  biomeName: string;
  biomeId: number;
  canSleep: boolean;
  canFly: boolean;
  canBeSeenOnMap: boolean;
  canFreeze: boolean;
  canSeeDaylight: boolean;
  canShowNameTag: boolean;
  canStartSleepInBed: boolean;
  canPickupItems: boolean;
  inAir: boolean;
  inWater: boolean;
  inLava: boolean;
  inRain: boolean;
  inSnow: boolean;
  inWall: boolean;
  inWaterOrRain: boolean;
  inWorld: boolean;
  inClouds: boolean;
  isLoading: boolean;
  isInvisible: boolean;
  isInsidePortal: boolean;
  isHurt: boolean;
  isTrusting: boolean;
  isTouchingDamageBlock: boolean;
  isHungry: boolean;
  isOnFire: boolean;
  isOnGround: boolean;
  isOnHotBlock: boolean;
  isRiding: boolean;
  isDancing: boolean;
  isSleeping: boolean;
  isMoving: boolean;
  isSneaking: boolean;
  isSprinting: boolean;
  isFlying: boolean;
  isCreative: boolean;
  isSurvival: boolean;
  isSpectator: boolean;
  isAdventure: boolean;
  isGliding: boolean;
  isTrading: boolean;

  isOP(): boolean;
  setPermLevel(level: number): void;
  setGameMode(gm: number): void;
  runcmd(cmd: string): boolean;
  teleport(pos: any): boolean;
  kill(): boolean;
  kick(msg?: string): boolean;
  tell(msg: string): boolean;
  setTitle(title: string): boolean;
  talkAs(msg: string): boolean;
  talkTo(msg: string): boolean;
  rename(name: string): boolean;
  transServer(address: string, port: number): boolean;
  hurt(damage: number): boolean;
  heal(health: number): boolean;
  setHealth(health: number): void;
  setMaxHealth(health: number): void;
  setAbsorption(value: number): void;
  setAttackDamage(value: number): void;
  setMaxAttackDamage(value: number): void;
  setFollowRange(value: number): void;
  setKnockbackResistance(value: number): void;
  setLuck(value: number): void;
  setMovementSpeed(speed: number): void;
  setUnderwaterMovementSpeed(speed: number): void;
  setLavaMovementSpeed(speed: number): void;
  setHungry(hungry: boolean): void;
  setOnFire(fire: boolean): void;
  setFire(ticks: number): void;
  stopFire(): void;
  refreshChunks(): void;
  giveItem(item: LseItem): boolean;
  clearItem(name?: string): number;
  setSprinting(sprint: boolean): boolean;
  sendToast(title: string, msg: string): void;
  distanceTo(entity: any): number;
  distanceToSqr(entity: any): number;
  getBlockStandingOn(): LseBlock | null;
  getDevice(): LseDevice;
  getHand(): LseItem | null;
  getOffHand(): LseItem | null;
  getInventory(): LseContainer;
  getArmor(): LseContainer;
  getEnderChest(): LseContainer;
  getRespawnPosition(): FloatPos | null;
  setRespawnPosition(pos: FloatPos): void;
  refreshItems(): void;
  getScore(name: string): number;
  setScore(name: string, value: number): boolean;
  addScore(name: string, value: number): boolean;
  reduceScore(name: string, value: number): boolean;
  deleteScore(name: string): boolean;
  setSidebar(scores: Record<string, number>): boolean;
  removeSidebar(): boolean;
  setBossBar(uid: number, title: string, percent: number, color?: number): boolean;
  removeBossBar(uid: number): boolean;
  addLevel(count: number): boolean;
  reduceLevel(count: number): boolean;
  getLevel(): number;
  setLevel(level: number): boolean;
  resetLevel(): boolean;
  setScale(scale: number): void;
  addExperience(count: number): boolean;
  reduceExperience(count: number): boolean;
  getCurrentExperience(): number;
  setCurrentExperience(exp: number): boolean;
  getTotalExperience(): number;
  setTotalExperience(exp: number): boolean;
  getXpNeededForNextLevel(): number;
  sendSimpleForm(form: LseSimpleForm, callback: (player: LsePlayer, index: number) => void): void;
  sendModalForm(title: string, content: string, btn1: string, btn2: string, callback: (player: LsePlayer, result: boolean) => void): void;
  sendCustomForm(form: LseCustomForm, callback: (player: LsePlayer, results: Record<string, any>) => void): void;
  sendForm(form: any, callback: any): void;
  closeForm(): void;
  setExtraData(key: string, data: any): boolean;
  getExtraData(key: string): any;
  delExtraData(key: string): boolean;
  getNbt(): NbtCompound;
  setNbt(nbt: NbtCompound): boolean;
  addTag(tag: string): boolean;
  hasTag(tag: string): boolean;
  removeTag(tag: string): boolean;
  getAllTags(): string[];
  getAbilities(): Record<string, any>;
  getAttributes(): Record<string, any>[];
  getEntityFromViewVector(maxDistance: number): LseEntity | null;
  getBlockFromViewVector(includeLiquid: boolean, isSolid: boolean, maxDistance: number, isFullBlock?: boolean): LseBlock | null;
  isSimulatedPlayer(): boolean;
  quickEvalMolangScript(script: string): number;
  getAllEffects(): any[];
  addEffect(effect: string, duration: number, amplifier: number, showParticles?: boolean, ambient?: boolean, showAnimation?: boolean): boolean;
  removeEffect(effect: string): boolean;
  getMoney(): number;
  setMoney(money: number): boolean;
  reduceMoney(money: number): boolean;
  addMoney(money: number): boolean;
  transMoney(to: any, money: number): boolean;
  getMoneyHistory(): any[];
  toEntity(): LseEntity;
  getIP(): string;
  getAllItems(): LseItem[];
  removeItem(item: LseItem): boolean;
  setAbility(ability: string, value: boolean): void;
  getOnlinePlayers(): LsePlayer[];
}

interface LseEntity {
  name: string;
  type: string;
  id: number;
  pos: FloatPos;
  posDelta: FloatPos;
  feetPos: FloatPos;
  blockPos: IntPos;
  maxHealth: number;
  health: number;
  canFly: boolean;
  canFreeze: boolean;
  canSeeDaylight: boolean;
  canPickupItems: boolean;
  inAir: boolean;
  inWater: boolean;
  inLava: boolean;
  inRain: boolean;
  inSnow: boolean;
  inWall: boolean;
  inWaterOrRain: boolean;
  inWorld: boolean;
  inClouds: boolean;
  speed: number;
  biomeName: string;
  biomeId: number;
  direction: DirectionAngle;
  uniqueId: number;
  runtimeId: number;
  isInvisible: boolean;
  isInsidePortal: boolean;
  isTrusting: boolean;
  isTouchingDamageBlock: boolean;
  isOnFire: boolean;
  isOnGround: boolean;
  isOnHotBlock: boolean;
  isTrading: boolean;
  isRiding: boolean;
  isDancing: boolean;
  isSleeping: boolean;
  isAngry: boolean;
  isBaby: boolean;
  isMoving: boolean;

  setPosDelta(delta: FloatPos): void;
  teleport(pos: any): boolean;
  kill(): boolean;
  despawn(): boolean;
  remove(): boolean;
  hurt(damage: number): boolean;
  heal(health: number): boolean;
  setHealth(health: number): void;
  setAbsorption(value: number): void;
  setAttackDamage(value: number): void;
  setMaxAttackDamage(value: number): void;
  setFollowRange(value: number): void;
  setKnockbackResistance(value: number): void;
  setLuck(value: number): void;
  setMovementSpeed(speed: number): void;
  setUnderwaterMovementSpeed(speed: number): void;
  setLavaMovementSpeed(speed: number): void;
  setMaxHealth(health: number): void;
  setOnFire(fire: boolean): void;
  setFire(ticks: number): void;
  stopFire(): void;
  setScale(scale: number): void;
  distanceTo(entity: any): number;
  distanceToSqr(entity: any): number;
  isPlayer(): boolean;
  toPlayer(): LsePlayer | null;
  isItemEntity(): boolean;
  toItem(): LseItem | null;
  getBlockStandingOn(): LseBlock | null;
  getArmor(): LseContainer;
  hasContainer(): boolean;
  getContainer(): LseContainer | null;
  refreshItems(): void;
  getNbt(): NbtCompound;
  setNbt(nbt: NbtCompound): boolean;
  addTag(tag: string): boolean;
  removeTag(tag: string): boolean;
  hasTag(tag: string): boolean;
  getAllTags(): string[];
  getEntityFromViewVector(maxDistance: number): LseEntity | null;
  getBlockFromViewVector(includeLiquid: boolean, isSolid: boolean, maxDistance: number, isFullBlock?: boolean): LseBlock | null;
  quickEvalMolangScript(script: string): number;
  getAllEffects(): any[];
  addEffect(effect: string, duration: number, amplifier: number, showParticles?: boolean, ambient?: boolean, showAnimation?: boolean): boolean;
  removeEffect(effect: string): boolean;
}

interface LseBlock {
  name: string;
  type: string;
  id: number;
  pos: IntPos;
  tileData: number;
  variant: number;
  translucency: number;
  thickness: number;
  isAir: boolean;
  isBounceBlock: boolean;
  isButtonBlock: boolean;
  isCropBlock: boolean;
  isDoorBlock: boolean;
  isFenceBlock: boolean;
  isFenceGateBlock: boolean;
  isThinFenceBlock: boolean;
  isHeavyBlock: boolean;
  isStemBlock: boolean;
  isSlabBlock: boolean;
  isUnbreakable: boolean;
  isWaterBlockingBlock: boolean;

  getNbt(): NbtCompound;
  setNbt(nbt: NbtCompound): void;
  getBlockState(): Record<string, any>;
  hasContainer(): boolean;
  getContainer(): LseContainer | null;
  hasBlockEntity(): boolean;
  getBlockEntity(): LseBlockEntity | null;
  removeBlockEntity(): boolean;
  destroyBlock(drop?: boolean): boolean;
}

interface LseBlockEntity {
  name: string;
  pos: IntPos;
  type: string;
  getNbt(): NbtCompound;
  setNbt(nbt: NbtCompound): void;
  getBlock(): LseBlock;
}

interface LseItem {
  name: string;
  type: string;
  id: number;
  count: number;
  maxCount: number;
  aux: number;
  damage: number;
  attackDamage: number;
  maxDamage: number;
  maxStackSize: number;
  lore: string[];
  isArmorItem: boolean;
  isBlock: boolean;
  isDamageableItem: boolean;
  isDamaged: boolean;
  isEnchanted: boolean;
  isEnchantingBook: boolean;
  isFireResistant: boolean;
  isFullStack: boolean;
  isGlint: boolean;
  isHorseArmorItem: boolean;
  isLiquidClipItem: boolean;
  isMusicDiscItem: boolean;
  isOffhandItem: boolean;
  isPotionItem: boolean;
  isStackable: boolean;
  isWearableItem: boolean;

  set(item: LseItem): boolean;
  clone(): LseItem;
  isNull(): boolean;
  setNull(): void;
  setAux(aux: number): void;
  setLore(lores: string[]): void;
  setDisplayName(name: string): void;
  setDamage(damage: number): void;
  getNbt(): NbtCompound;
  setNbt(nbt: NbtCompound): void;
  match(item: LseItem): boolean;
}

interface LseContainer {
  size: number;
  type: string;
  addItem(item: LseItem): void;
  addItemToFirstEmptySlot(item: LseItem): void;
  hasRoomFor(item: LseItem): boolean;
  removeItem(index: number, count?: number): void;
  getItem(index: number): LseItem | null;
  setItem(index: number, item: LseItem): void;
  getAllItems(): LseItem[];
  removeAllItems(): void;
  isEmpty(): boolean;
}

interface LseDevice {
  ip: string;
  avgPing: number;
  avgPacketLoss: number;
  lastPing: number;
  lastPacketLoss: number;
  os: string;
  inputMode: number;
  serverAddress: string;
  clientId: string;
}

interface LseSimpleForm {
  setTitle(title: string): LseSimpleForm;
  setContent(content: string): LseSimpleForm;
  addButton(text: string, image?: string): LseSimpleForm;
}

interface LseCustomForm {
  setTitle(title: string): LseCustomForm;
  addHeader(text: string): LseCustomForm;
  addLabel(text: string): LseCustomForm;
  addDivider(): LseCustomForm;
  addInput(title: string, placeholder?: string, defaultValue?: string): LseCustomForm;
  addSwitch(title: string, defaultValue?: boolean): LseCustomForm;
  addDropdown(title: string, items: string[], defaultIndex?: number): LseCustomForm;
  addSlider(title: string, min: number, max: number, step?: number, defaultValue?: number): LseCustomForm;
  addStepSlider(title: string, steps: string[], defaultIndex?: number): LseCustomForm;
  setSubmitButton(text: string): LseCustomForm;
}

interface LseObjective {
  name: string;
  displayName: string;
  setDisplay(slot: string): void;
  setScore(entity: any, value: number): void;
  addScore(entity: any, value: number): void;
  reduceScore(entity: any, value: number): void;
  deleteScore(entity: any): void;
  getScore(entity: any): number;
}

interface NbtCompound {
  getKeys(): string[];
  getTypeOf(key: string): number;
  setByte(key: string, value: number): void;
  setShort(key: string, value: number): void;
  setInt(key: string, value: number): void;
  setLong(key: string, value: number): void;
  setFloat(key: string, value: number): void;
  setDouble(key: string, value: number): void;
  setString(key: string, value: string): void;
  setByteArray(key: string, value: number[]): void;
  setTag(key: string, tag: NbtTag): void;
  removeTag(key: string): void;
  getData(key: string): any;
  getTag(key: string): NbtTag;
  toObject(): Record<string, any>;
  toSNBT(): string;
  toBinaryNBT(): string;
  destroy(): void;
}

interface NbtTag {
  getType(): number;
  set(value: any): void;
  get(): any;
  toString(): string;
}

declare namespace ll {
  const language: string;
  const major: number;
  const minor: number;
  const revision: number;
  const scriptEngineVersion: string;
  const status: number;
  const isWine: boolean;
  const isDebugMode: boolean;
  const pluginsRoot: string;
  function versionString(): string;
  function requireVersion(major: number, minor: number, revision?: number): boolean;
  function listPlugins(): string[];
  function getAllPluginInfo(): any[];
  function getPluginInfo(name: string): any;
  function getCurrentPluginInfo(): any;
  function exports(func: Function, namespace: string, name: string): boolean;
  function imports(namespace: string, name: string): Function;
  function hasExported(namespace: string, name: string): boolean;
  function require(modulePath: string): any;
  function eval(code: string): any;
  function registerPlugin(name: string, introduction?: string, version?: string, other?: Record<string, any>): boolean;
  function onUnload(callback: () => void): void;
}

declare function log(...args: any[]): boolean;
declare function colorLog(color: string, ...args: any[]): boolean;
declare function setTimeout(callback: Function, ms: number): number;
declare function setInterval(callback: Function, ms: number): number;
declare function clearInterval(id: number): void;
declare function clearTimeout(id: number): void;

declare namespace data {
  function parseJson(jsonStr: string): any;
  function toJson(value: any, pretty?: boolean): string;
  function toMD5(str: string): string;
  function toSHA1(str: string): string;
  function toBase64(str: string): string;
  function fromBase64(str: string): string;
  function xuid2name(xuid: string): string;
  function name2xuid(name: string): string;
}

declare namespace money {
  function get(xuid: string): number;
  function set(xuid: string, money: number): boolean;
  function add(xuid: string, money: number): boolean;
  function reduce(xuid: string, money: number): boolean;
  function trans(from: string, to: string, money: number): boolean;
  function getHistory(xuid: string, time?: number): any[];
  function clearHistory(xuid: string): boolean;
}

declare namespace network {
  function httpGet(url: string, callback: (response: string, error: string) => void): boolean;
  function httpPost(url: string, data: string, callback: (response: string, error: string) => void): boolean;
}

declare namespace file {
  function readFrom(path: string): string | null;
  function writeTo(path: string, content: string): boolean;
  function writeLine(path: string, content: string): boolean;
  function createDir(path: string): boolean;
  function copy(from: string, to: string): boolean;
  function move(from: string, to: string): boolean;
  function rename(from: string, to: string): boolean;
  function remove(path: string): boolean;
  function exists(path: string): boolean;
  function checkIsDir(path: string): boolean;
  function getFileSize(path: string): number;
  function getFilesList(path: string): string[];
}

declare namespace system {
  function getTimeStr(): string;
  function getTimeObj(): { Y: number; M: number; D: number; h: number; m: number; s: number; ms: number };
  function randomGuid(): string;
  function cmd(command: string): number;
  function newProcess(command: string): void;
}

declare namespace logger {
  function log(...args: any[]): void;
  function debug(...args: any[]): void;
  function info(...args: any[]): void;
  function warn(...args: any[]): void;
  function error(...args: any[]): void;
  function fatal(...args: any[]): void;
  function setTitle(title: string): void;
  function setConsole(enabled: boolean): void;
  function setFile(path: string): void;
  function setPlayer(player: any): void;
  function setLogLevel(level: number): void;
}
