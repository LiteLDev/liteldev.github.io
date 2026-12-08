# Run a survival agent

By the end of this tutorial, you will run `@bedboo/agent` on your own Bedrock Dedicated Server, watch it progress through survival from wood and stone tools to iron, a 5×5 house, and deep ores, and stop it with a full run report. `@bedboo/agent` is a scripted (no LLM) survival agent built on bedboo that plays through the public [mineflayer](https://github.com/PrismarineJS/mineflayer) API and ecosystem plugins (`mineflayer-pathfinder`, `-collectblock`, `-tool`, `-armor-manager`, `-auto-eat`, `-pvp`), joining as an ordinary offline player with no operator rights and no commands.

## What you need

- A Bedrock Dedicated Server (BDS) with a survival world running a version that bedboo supports (see [Supported versions](https://levimc.org/bedboo/reference/versions/)), on your PC or local network. A server from [Your first server](../server/first-server.md) works.
- [Node.js](https://nodejs.org/) **24** or newer and [Git](https://git-scm.com), running on Windows, Linux, or macOS on an **x64** processor (the default RakNet transport has no ARM builds).
- Minecraft Bedrock, if you want to join the server and watch the agent play in-game. Without it, you can still run the agent and follow its logs.

Check your Node.js version in a terminal:

```bash
node -v
```

You should see `v24` or higher.

## 1. Get bedboo

bedboo is not published to npm yet. It fixes several dependencies with pnpm patches that apply only inside its own workspace, so you run it from a checkout of its repository. If you already set up the repository in [Your first bedboo bot](./first-bedboo-bot.md), skip to step 2.

```bash
git clone https://github.com/LiteLDev/bedboo
cd bedboo
corepack enable
pnpm install
```

`corepack enable` provides the exact version of pnpm that the repository requires. `pnpm install` should finish by listing the installed packages with no errors.

From the root of the repository, check that the workspace works:

```bash
node -e "console.log(typeof require('bedboo').createBot)"
```

You should see `function`.

![A dark zsh terminal in ~/bedboo after running node -e "console.log(typeof require('bedboo').createBot)": it prints "function".](./images/en/survival-agent-01-check.svg)

::: details `corepack` is not found, or not allowed
Node.js 25 and newer no longer include corepack. Install it with `npm install -g corepack`, then run `corepack enable` again. On Windows, if Node.js is installed in `C:\Program Files`, run `corepack enable` once in a terminal opened as administrator. For more details, see [Install bedboo](https://levimc.org/bedboo/install).
:::

## 2. Make a package for your agent

Create a workspace package inside the `bedboo` repository so your script can load `@bedboo/agent`.

1. Create the folder `packages/my-agent` in the repository.
2. Inside it, create `package.json`:

   ![The file packages/my-agent/package.json in Visual Studio Code: name "my-agent", private true, and dependencies "bedboo": "workspace:*" and "@bedboo/agent": "workspace:*".](./images/en/survival-agent-02-package.svg)

   ```json
   {
     "name": "my-agent",
     "private": true,
     "dependencies": {
       "bedboo": "workspace:*",
       "@bedboo/agent": "workspace:*"
     }
   }
   ```

3. In the root of the repository, run `pnpm install` again.

You should see `Scope: all 5 workspace projects` followed by `Already up to date`, with no errors. If `pnpm install` does not pick up `my-agent`, check that the folder is directly under `packages/` and that `package.json` has valid JSON.

![A dark zsh terminal in ~/bedboo after running pnpm install with the new package: "Scope: all 5 workspace projects", a WARN about 14 deprecated subdependencies, "Already up to date", and "Done in 1.6s using pnpm v12.14.0", with no errors.](./images/en/survival-agent-03-install.svg)

## 3. Prepare the server

The agent joins as an ordinary offline player over RakNet and plays legit survival. It needs no operator rights and no cheats. Configure the server so it can connect:

1. Stop the server.
2. Open `server.properties` in the server folder and set:

   ![The settings in server.properties (D:\servers\survival) in Visual Studio Code: transport=raknet, online-mode=false, allow-list=false, and server-port=19132.](./images/en/survival-agent-04-properties.svg)

   ```properties
   transport=raknet
   online-mode=false
   allow-list=false
   server-port=19132
   ```

   | Setting | Why |
   | --- | --- |
   | `transport=raknet` | BDS 1.26.51 and newer use NetherNet by default; bedboo connects over RakNet unless told otherwise. |
   | `online-mode=false` | The agent joins as an offline player with no Xbox Live identity. |
   | `allow-list=false` | Otherwise, add `Agent` (or the `username` you pick) to `allowlist.json`. |
   | `server-port=19132` | Matches the default port used in the script below. |

3. Start the server and wait for `Server started.` Note the game version printed at startup in case you need to pass it to the bot.

   ![Windows Terminal (Windows PowerShell) in D:\servers\survival running lip run: the server output shows "Starting Server", "Version: 1.26.60.6", LeviLamina 26.60.13 loading mods, ports 19132 and 19133, and "Server started."](./images/en/survival-agent-05-server.svg)

::: warning Keep an offline server private
With `online-mode=false`, anybody can join under any name. Keep such a server on your own network, or keep `online-mode=true` and pass Microsoft account settings through `botOptions` (see the [API](https://levimc.org/bedboo/reference/api.html)).
:::

A `TRANSPORT TYPE ERROR … not set to NetherNet` line right after `Server started.` is harmless: BDS is warning that vanilla clients may soon require NetherNet, and RakNet clients still connect fine.

## 4. Write the agent script

Create `packages/my-agent/index.js` with the quick-start workflow from the `@bedboo/agent` guide, wrapped in an `async` function so Node.js can run the `await` calls directly:

![The file packages/my-agent/index.js in Visual Studio Code: an async main() creates the Agent (host 127.0.0.1, port 19132, username Agent, log console.log), runs obtain iron_pickaxe, build house5x5, and mine diamond and emerald, writes report.json, and stops.](./images/en/survival-agent-06-script.svg)

```js
const { Agent } = require('@bedboo/agent')

async function main() {
  const agent = await Agent.create({ host: '127.0.0.1', port: 19132, username: 'Agent', log: console.log })
  await agent.run('obtain', { item: 'iron_pickaxe' }) // wood, stone, a furnace, iron… whatever it takes
  await agent.run('build', { blueprint: 'house5x5' }) // materials obtained, verified block by block
  await agent.run('mine', { all: [{ item: 'diamond' }, { item: 'emerald' }] })
  agent.writeReport('report.json') // tasks, timings, deaths, fights, event log
  await agent.stop()
}

main()
```

What each call does:

- `Agent.create(...)` connects to your server at `127.0.0.1:19132` as `Agent` and prints progress lines to the terminal via `log: console.log`.
- `agent.run('obtain', { item: 'iron_pickaxe' })` plans recursively by cost to gather wood, craft stone tools, make a furnace, mine iron, smelt it, and craft an iron pickaxe.
- `agent.run('build', { blueprint: 'house5x5' })` gathers the materials, builds the 5×5 house near the agent, verifies it block by block, and repairs anything wrong.
- `agent.run('mine', { all: [{ item: 'diamond' }, { item: 'emerald' }] })` shafts down for deep ores and explores toward the right biome when none is loaded.
- `agent.writeReport('report.json')` saves the tasks, timings, deaths, fights, and event log to `report.json`.
- `agent.stop()` disconnects the agent cleanly.

## 5. Run and watch the agent

From the root of the `bedboo` repository, start the agent:

```bash
node packages/my-agent/index.js
```

Within a few seconds, you should see log lines in your terminal as the agent spawns and starts its first task. In the server console, type `list`: you should see `Agent` listed as online.

![A terminal (zsh) in ~/bedboo after node packages/my-agent/index.js: the agent's log lines with elapsed seconds show "start" (username Agent, position, survival mode), "task-start" for obtain (iron_pickaxe), its plan, "mine" lines for oak_log, a new plan, and "craft" for oak_planks.](./images/en/survival-agent-07-run.svg)

To watch it play in-game, open Minecraft Bedrock and join your server (`127.0.0.1`, port `19132` on the same PC). As it progresses from wood to stone tools, iron, a house, and deep ores, background safety behaviors run automatically:

- Fighting or fleeing hostile mobs that attack it.
- Getting out of lava and swimming up for air.
- Eating through `mineflayer-auto-eat`.
- Sleeping through the night in its carried bed.
- Going back to recover its dropped items after a death.

::: details The agent does not join
| Symptom | Cause |
| --- | --- |
| `Connect timed out` | Wrong host or port, the server's `transport` is not `raknet`, or a firewall drops UDP. |
| `kicked` right after joining | `allow-list=true` without `Agent` in `allowlist.json`, or `online-mode=true`. The kick message tells you which. |
| Kicked as an outdated client or server | Your server does not match bedboo's default version family. Pass the server's game version via `botOptions` in `Agent.create` (see [Supported versions](https://levimc.org/bedboo/reference/versions/) and the [API](https://levimc.org/bedboo/reference/api.html)). |
| The RakNet backend fails to load | Not running on x64, or dependencies were installed outside the bedboo workspace. |
:::

## 6. Stop the agent and check the report

When all three tasks complete, the script writes `report.json` in the repository root and calls `await agent.stop()` to disconnect. You should see the process exit and `report.json` appear with the run's tasks, timings, deaths, fights, and event log.

![The file report.json in Visual Studio Code: the report of the run with username, startedAt, position, health, food, inventory, tasks (each with name, skill, args, attempts, ok, and timings), deaths, interventions, and events.](./images/en/survival-agent-08-report.svg)

To stop the agent early while it is still running, press `Ctrl+C` in the terminal. In your own scripts, call `await agent.stop()` whenever you want to disconnect cleanly.

## 7. Customize options, events, and skills

You can adjust how the agent behaves, stream live events, or run different survival tasks.

**Listen to live events** with `agent.on('event', e)`, which streams `{ t, type, … }` objects (`task-start`, `mine`, `craft`, `smelt`, `place`, `safety`, `death`, `log`, …):

```js
agent.on('event', (e) => console.log(e.type, e))
```

When you run the script again, you should see each structured event logged as it happens.

![A terminal (zsh) in ~/bedboo after node packages/my-agent/index.js with agent.on('event', …) added: after each log line, console.log prints the event object itself, starting with start and followed by task-start, log, and mine.](./images/en/survival-agent-09-events.svg)

**Run individual tasks or scenarios:**

- `agent.run(skill, args, { timeout, retries })` runs one skill as a task.
- `agent.runScenario({ name, steps, timeout, verify })` runs steps in order, stops at the first failure, and returns the report.

**Configure `Agent.create(opts)`:**

| Option | Purpose |
| --- | --- |
| `host`, `port`, `username` | Server address, port, and player name (default `Agent`). |
| `bot`, `botOptions` | Attach to an existing spawned bot, or pass extra `createBot` options (such as server `version` or authentication). |
| `safety` | Enable (`true`), configure with an options object, or disable (`false`) background safety behaviors. |
| `autoEat`, `keepFed` | Eat automatically; `keepFed` hunts for food between tasks when hungry. |
| `recoverItems` | Go back for dropped items after a death. |
| `rest`, `shelter` | `rest` (default `true`) sleeps through the night in the carried bed; `shelter` (default `false`) waits the night out in the house or a sealed hole when the agent has no bed or armor. |
| `maxEvents`, `watchdogInterval` | Maximum events kept for the report (default `5000`) and milliseconds between stuck checks (default `5000`). |
| `log`, `skills` | Line sink function for logs, and custom skill registry. |

**Built-in skills** (each skill is `async (bot, args) => result` with `args.signal` as the runner's `AbortSignal`, and never sends commands):

| Skill | Does |
| --- | --- |
| `obtain` | Gets `count` × `item` by any means: craft, smelt, mine, gather, or hunt, recursively, planned by cost. |
| `mine` | Mines ores and stone: shafts down to deep ones and explores toward the right biome when none is loaded. |
| `gather` | Collects surface blocks: logs (`item: 'log'` for any log), sand, gravel, and more. |
| `craft` | Uses `bot.recipesFor` / `bot.craft` in the 2×2 grid or a crafting table (placed and taken back). |
| `smelt` | Uses `bot.openFurnace`; the furnace is placed and taken back. |
| `build` | Builds a blueprint near the bot, verifies it block by block, and repairs what is wrong. |
| `navigate` | Runs pathfinder with re-planning, legs for far goals, and unsticking. |
| `explore` | Walks in a spiral until a block or biome is loaded. |
| `surface`, `descend`, `escape` | Gets out of a mine, digs down a safe shaft, or performs last-resort unsticking. |
| `food`, `hunt`, `fish` | Keeps fed by hunting passive animals and cooking the meat, or fishing. |
| `rest` | Sleeps through the night in the carried bed, or takes shelter. |
| `combat`, `portal`, `nether`, `end` | Handles fighting, portals, and the other dimensions. |

For the full description of skills, the obtain planner, safety behaviors, and blueprint format, see the [`@bedboo/agent` README](https://github.com/LiteLDev/bedboo/tree/main/packages/agent#readme).

## What you have now

- The `bedboo` workspace with your own `packages/my-agent` package.
- A Bedrock Dedicated Server configured so `@bedboo/agent` can join and play legit survival.
- A runnable survival agent script that gathers tools, builds a 5×5 house, mines ores, writes `report.json`, and stops cleanly.

## Next steps

- Write a custom bot from scratch with bedboo and `mineflayer-pathfinder`: [Your first bedboo bot](./first-bedboo-bot.md).
- Automate mod tests against a real game client: [Test your mod automatically](./test-a-mod-with-bedd.md).
- Read the survival agent reference: [Survival agent](https://levimc.org/bedboo/guide/agent.html) and the [`@bedboo/agent` README](https://github.com/LiteLDev/bedboo/tree/main/packages/agent#readme).
- Explore `createBot` options, NetherNet, and Microsoft accounts: [API](https://levimc.org/bedboo/reference/api.html).
- See other mineflayer plugins on Bedrock: [Ecosystem plugins](https://levimc.org/bedboo/guide/plugins.html).
- Check compatible server versions and server behavior: [Supported versions](https://levimc.org/bedboo/reference/versions/) and [BDS notes](https://levimc.org/bedboo/reference/bds.html).
- Learn more about bedboo: [bedboo](https://levimc.org/bedboo/).
