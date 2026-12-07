# 💼 Script Helper API

> This section covers commonly used **auxiliary functions** for tasks such as plugin registration, console output, and asynchronous execution.

These functions simplify script development by handling many of the underlying details for you.

## 💼 Script Assist API

The following APIs provide essential helper interfaces for scripts.

### Output Information To The Console

`log(data1,data2,...)`

- Parameter:
    - Variables or data to output.  
      Accepts any number of parameters of any type.
- Return value: `true`
- Return value type: `Boolean`

The text is written through the plugin's logger at the Info level, so each line starts with the time, `IFO` and the
plugin's name, the same as `logger.info`.

### Output Color Text

This is an enhanced version of the function above that supports colored output.

`colorLog(color,data1,data2,...)`

- Parameter:
    - color : `String`  
      The output color for this line (see the example and result below).
      One of `blue`, `sky_blue`, `green`, `red`, `cyan`, `bt_blue`, `yellow`, `pink`, `dk_blue`, `dk_green`, `dk_red`,
      `dk_yellow`, `purple`, `white` and `grey`. `blue` and `sky_blue` are the same color, and so are `cyan` and
      `bt_blue`. Any other value throws an error (`Invalid color!`).
    - data... :
      Variables or data to output.  
      Accepts any number of parameters of any type.
- Return value: `true`
- Return value type: `Boolean`

Like `log`, the colored text is written through the plugin's logger at the Info level, after the time, `IFO` and the
plugin's name.

#### Example:

```js
const colors = [
    "blue", "sky_blue", "green", "red", "cyan", "bt_blue", "yellow", "pink",
    "dk_blue", "dk_green", "dk_red", "dk_yellow", "purple", "white", "grey"
];
for (const color of colors) {
    colorLog(color, `colorLog("${color}", ...)`);
}
```

#### Show results:

![The server console after a plugin calls colorLog with each of the 15 colors](../../img/ColorLog.svg)

### Asynchronous Output

This function returns immediately after sending the output request, avoiding the blocking delay of synchronous I/O.
Because the underlying implementation uses locks, output from different `fastLog` calls will not interleave.

`fastLog(data1,data2,...)`

- Parameter:
    - data... :
      Variables or data to output.
      Accepts any number of parameters of any type.
- Return value: `true`
- Return value type: `Boolean`

### Delay the execution of a function for a period of time

`setTimeout(func,msec)`

- Parameter:

    - func : `Function`  
      The function to execute.

    - msec : `Integer`  
      The delay before execution, in milliseconds.
- Return value: the task ID.
- Return value type: `Integer`
    - Returns `Null` if the task failed.

### Delay the execution of a code segment for a period of time (eval)

`setTimeout(code,msec)`

- Parameter:

    - code : `String`  
      The code segment to execute.

    - msec : `Integer`  
      The delay before execution, in milliseconds.
- Return value: the task ID.
- Return value type: `Integer`
    - Returns `Null` if task creation failed.

### Set period execution function

`setInterval(func,msec)`

- Parameter:
    - func : `Function`  
      The function to execute.

    - msec : `Integer`  
      The execution interval, in milliseconds (ms).
- Return value: the task ID.
- Return value type: `Integer`

### Set period execution code segment (eval)

`setInterval(code,msec)`

- Parameter:
    - code : `String`  
      The code to execute.

    - msec : `Integer`  
      The execution interval, in milliseconds (ms).
- Return value: the task ID.
- Return value type: `Integer`
    - Returns `Null` if task creation failed.

### Cancel Delay/Period Execution Item

`clearInterval(taskid)`

- Parameter:
    - timerid : `Integer`  
      The task ID returned by one of the preceding functions.
- Return value: whether the cancellation succeeded.
- Return value type: `Boolean`
    - Returns `Null` if canceling the task failed.


