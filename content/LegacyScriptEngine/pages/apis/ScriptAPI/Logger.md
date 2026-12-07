# 📅 Logger API

> A large number of **helper functions** are provided here, including log functions, loader function interfaces, and
> more.

They make it easier and more natural for you to develop scripts and avoid a lot of unnecessary details.

## 📅 Generic logging API

In the past, it was a very troublesome thing to output logs in a certain format to a specified location.
Today, LSE provides you with a convenient generic logging interface.

### Concept: About log output levels

In order to rank the priority and importance of logs, we introduce the concept of **log output level**.
The higher the log output level, the more detailed the content of the log, but the larger the amount of logs output at
the same time.
See the table below for details:

| Log Output Level | Log Severity | Log Description                          |
|------------------|--------------|------------------------------------------|
| 0                | Slient       | No log output.                           |
| 1                | Fatal        | Only critical error messages.            |
| 2                | Error        | Only error and critical error messages.  |
| 3                | Warn         | Output arnings, errors, critical errors. |
| 4                | Info         | Output everythng except debug info.      |
| 5                | Debug        | Output everything.                       |

With the **Log output level** setting, you can easily filter out some unnecessary information in the production
environment.

The default value of the log output level is `4`, that is, all kinds of logs other than debug information will be
output.
With some APIs given below, you can adjust the log output level to your own desired value.

### Set Output Configuration

Before using the general log interface, you need to modify some configuration settings of the log output according to
your needs.

You can freely choose to send the log to the console, file or even a player by modifying the settings.
These settings can exist at the same time, for example, you can set to send to the console and file at the same time.
If you don't change any settings, by **default** the log is output to the console and to LeviLamina's own log file
(`latest.log` in LeviLamina's log folder), because every LeviLamina logger writes to both.

The optional `logLevel` of the three functions below does not set a level for that one output. It sets the log output
level of the whole plugin logger, the same as `logger.setLogLevel` below, so it
applies to every output. Separate levels per output are not supported.

#### Set whether the log is output to the console

`logger.setConsole(isOpen[,logLevel])`

- Parameter:
    - isOpen : `Boolean`  
      Set whether the log is output to the console.
      `true` turns the console output back on if it was turned off, `false` turns it off.
      The switch is on by default.
    - logLevel : `Integer`  
      (optional parameter) the log output level of the plugin logger (all outputs)
- Return value: `true`, or `false` if the plugin has no logger.
- Return value type: `Boolean`

#### Set whether the log is output to a file

`logger.setFile(filepath[,logLevel])`

- Parameter:
    - filepath : `String`  
      Set the file path where logs are also output.
      This file is in addition to LeviLamina's own log file, which the log is always written to.
      Each call replaces the file set by the previous call: the log goes to one extra file at a time.
      This output cannot be turned off again: `filepath` must be a `String`.
    - logLevel : `Integer`  
      (optional parameter) the log output level of the plugin logger (all outputs)
- Return value: whether a file set by an earlier call was replaced.
  The first call returns `false` even though the file output is set up.
  Returns `false` also if the plugin has no logger.
- Return value type: `Boolean`

If you want to output to a file, we recommend that you output the log uniformly to `BDS_Root_Directory/logs/` folder for
easy organization and inspection.

#### Set whether the log is output to a certain player

`logger.setPlayer(player[,logLevel])`

- Parameter:
    - player : `Player`  
      Set the target player object for sending logging output.
      Each call replaces the player set by the previous call: the log goes to one player at a time.
      Passing `Null` changes nothing and returns `false`; this output cannot be turned off again.
      The switch is off by default
    - logLevel : `Integer`  
      (optional parameter) the log output level of the plugin logger (all outputs)
- Return value: whether a player set by an earlier call was replaced.
  The first call returns `false` even though the player output is set up.
  Returns `false` also if the player or the plugin logger is missing.
- Return value type: `Boolean`

This is a function designed to facilitate in-game debugging. The log output to the player will be treated as a chat
message and displayed on the target player's screen.

### Output Log Function

After the setup is complete, you can use the function here to output the log.

`logger.log(data1,data2,...)` -> Output normal text  
`logger.debug(data1,data2,...)` -> Output debugging information  
`logger.info(data1,data2,...)`  -> Output prompt information  
`logger.warn(data1,data2,...)`  -> Output warning message  
`logger.error(data1,data2,...)`  -> Output error messages  
`logger.fatal(data1,data2,...)`  -> Output critical error message

- Parameter:
    - Variable or data to be output  
      Can be of any type, and the number of parameters can be any number.
- Return value: `true`
- Return value type: `Boolean`

`logger.log` writes at the Info level, the same as `logger.info`.
Every line starts with the **current time, the log type and the header**.
For example: in a plugin named `MyPlugin`, you call `logger.error("Fail to transport the player")`  
The result of the log output in the console is:

```log
19:41:03.123 ERR [MyPlugin] Fail to transport the player
```

### Other Settings

In addition, there are other settings to change the format of the output log

#### Set custom log message headers

`logger.setTitle(title)`

- Parameter:
    - title : `String`  
      The custom header to set.
- Return value: `true`
- Return value type: `Boolean`

The "Header" is the text at the beginning of a log entry, used to visually distinguish the source of the log. By default, the header is the plugin's name, because LSE gives each plugin a logger named after it.

For example, if you set a custom header with `logger.setTitle("LeviLamina")`, the log output will look like this:

```log
20:05:26.481 ERR [LeviLamina] Fail to transport the player
```

`setTitle` switches the plugin to the logger named `title`, so the outputs and the level set earlier with `setConsole`,
`setFile`, `setPlayer` and `setLogLevel` do not carry over. Call `setTitle` first, then change the other settings.

#### Unified modification log output level

`logger.setLogLevel(level)`

- Parameter:
    - level : `Integer`  
      The log output level.
- Return value: `true`
- Return value type: `Boolean`

Uniformly resets the log output level across all output destinations.

