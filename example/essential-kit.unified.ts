import { Event, Command, Player, Item, Server, Scheduler, GUI, Database, Color, Logger } from 'rosettamc';

const DB = Database.open('essential_kit_data');
const cooldowns = new Map<string, number>();

Server.onEnable(() => {
  Logger.info(Color.translate('&a[EssentialKit] Plugin enabled!'));
});

Server.onDisable(() => {
  DB.close();
  Logger.info(Color.translate('&c[EssentialKit] Plugin disabled.'));
});

Event.listen('player.join', (ctx) => {
  const player = ctx.getPlayer();
  if (!player) return;

  Player.sendMessage(player, Color.translate('&6&lWelcome &e' + player.getName() + ' &6&lto the server!'));
  Player.sendMessage(player, Color.translate('&7Type &f/kit &7to get started'));

  const joined = DB.get(player.getUUID() || player.getName());
  if (!joined) {
    DB.set(player.getUUID() || player.getName(), Date.now().toString());
    Player.giveItem(player, Item.create('minecraft:cooked_beef', 8));
    Player.sendMessage(player, Color.translate('&aYou received a welcome gift!'));
  }

  Server.broadcast(Color.translate('&7[&a+&7] &f' + player.getName()));
});

Event.listen('player.left', (ctx) => {
  const player = ctx.getPlayer();
  if (!player) return;
  Server.broadcast(Color.translate('&7[&c-&7] &f' + player.getName()));
});

Event.listen('player.chat', (ctx) => {
  const msg = ctx.get('message');
  if (msg && typeof msg === 'string' && msg.includes('&')) {
    ctx.setCancelled(true);
    Player.sendMessage(ctx.getPlayer(), Color.translate('&cColor codes not allowed!'));
  }
});

Command.register('kit', 'Open the kit menu', (ctx) => {
  if (!ctx.isPlayer()) { ctx.reply('Only players can use this'); return; }
  const player = ctx.getPlayer()!;

  const form = GUI.createSimple(Color.translate('&8Kit Selector'), Color.translate('&7Choose a kit:'));
  form.addButton(Color.translate('&eStarter Kit\n&7Basic tools and food'));
  form.addButton(Color.translate('&bBuilder Kit\n&7Building materials'));
  form.addButton(Color.translate('&cPvP Kit\n&7Armor and weapons'));
  form.show(player, (p, index) => {
    const kits = [
      { name: 'Starter', items: ['stone_sword', 'cooked_beef:8', 'torch:16'] },
      { name: 'Builder', items: ['dirt:64', 'oak_planks:64', 'stone:64'] },
      { name: 'PvP', items: ['iron_sword', 'bow', 'arrow:32', 'golden_apple:3'] },
    ];
    if (index < 0 || index >= kits.length) return;
    const kit = kits[index];
    const now = Date.now();
    const last = cooldowns.get(p.getName() + '_kit') || 0;
    if (now - last < 30000) {
      Logger.warn(Color.translate(`&c${p.getName()} tried to claim kit too fast`));
      Player.sendMessage(p, Color.translate('&cPlease wait before claiming another kit'));
      return;
    }
    cooldowns.set(p.getName() + '_kit', now);
    kit.items.forEach((entry) => {
      const [type, countStr] = entry.split(':');
      const count = parseInt(countStr || '1');
      const item = Item.create('minecraft:' + type, count);
      if (item) Player.giveItem(p, item);
    });
    Player.sendMessage(p, Color.translate('&aYou received the &e' + kit.name + ' &akit!'));
  });
});

Command.register('home', 'Teleport to your home', (ctx) => {
  if (!ctx.isPlayer()) { ctx.reply('Only players can use this'); return; }
  const player = ctx.getPlayer()!;
  const uuid = player.getUUID() || player.getName();
  const data = DB.get('home_' + uuid);
  if (!data) {
    Player.sendMessage(player, Color.translate('&cNo home set! Use &f/sethome'));
    return;
  }
  const [x, y, z] = data.split(',').map(Number);
  Player.teleport(player, { getX: () => x, getY: () => y, getZ: () => z, getWorld: () => null, getYaw: () => 0, getPitch: () => 0, distanceTo: () => 0, add: () => null });
  Player.sendMessage(player, Color.translate('&aTeleported to your home!'));
});

Command.register('sethome', 'Set your home location', (ctx) => {
  if (!ctx.isPlayer()) { ctx.reply('Only players can use this'); return; }
  const player = ctx.getPlayer()!;
  const loc = player.getLocation();
  const uuid = player.getUUID() || player.getName();
  DB.set('home_' + uuid, `${loc.getX()},${loc.getY()},${loc.getZ()}`);
  Player.sendMessage(player, Color.translate('&aHome set!'));
});

Command.register('heal', 'Heal a player', (ctx) => {
  const target = ctx.args[0] ? Player.get(ctx.args[0]) : ctx.getPlayer();
  if (!target) { ctx.reply('Player not found'); return; }
  Player.setHealth(target, Player.getMaxHealth(target));
  Player.setFoodLevel(target, 20);
  Player.setSaturation(target, 10);
  Player.sendMessage(target, Color.translate('&aYou have been healed!'));
  ctx.reply(Color.translate('&aHealed &e' + target.getName()));
});

Scheduler.interval(18000, () => {
  const worlds = Server.getWorlds();
  const time = worlds.length > 0 ? World.getTime(worlds[0]) : 0;
  if (time >= 13000 && time <= 14000) {
    Server.broadcast(Color.translate('&6&lNight has fallen! &eStay safe.'));
  }
});

Scheduler.interval(2400, () => {
  const players = Server.getOnlinePlayers();
  if (players.length === 0) return;
  const p = players[Math.floor(Math.random() * players.length)];
  Server.broadcast(Color.translate('&7[&dTip&7] &fCheck out &e/kit &ffor free items!'));
  Logger.info(Color.translate(`&7Tip shown to ${p.getName()}`));
});
