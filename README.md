# Artext

Structured text styling and formatting with extensible rendering.

---
Usage:

```ts
import { ax } from 'artext';

ax.log(ax.green('Artext'));

ax.log(ax.red('Hello'), ', ' ax.bold.blue('World'), '!');

ax.log(
    ax.bold.aqua('Server'),
    ax.block(
        ax.segment('Host: ', ax.green('localhost')),
        ax.segment('Port: ', ax.yellow('3000'))
    )
);

```

Artext composes text into a structure that is rendered by a writer.
Items can be strings, arrays, or scopes, and are concatenated without
implicit spacing.

`ax.ansi(...items)` returns an ANSI string
`ax.log(...items)` and `ax.error(...items)` write directly to the console's log and error

## Styles

Styles are immutable, chainable, and reusable.

```ts
ax.bold.red('Hello');
ax.italic.white.back.navy('Hello');

const intense = ax.bold.red;

ax.error(intense('Invalid input'));
```

### Modifiers

Modifiers of the same kind replace one another.

| Kind | Modifiers |
| --- | --- |
| Intensity | `.bold`, `.dim`, `.boldim` |
| Underline | `.underline`, `.single`, `.double`, `.curly`, `.dotted`, `.dashed` |
| Independent | `.italic`, `.overline`, `.strike`, `.blink`, `.inverse`, `.hidden` |

### Colors

Foreground (`fore`), background (`back`), and underline (`under`)
provide identical color interfaces. Foreground colors can also be
accessed directly.

```ts
ax.red;
ax.fore.red;
ax.back.red;
ax.under.red;

ax.curly.white.back.navy.under.aqua('Hello');
```

Each accepts the 16 named colors, indexed colors (0–255), and RGB colors.

```ts
ax.color(128);
ax.rgb(255, 128, 0);
ax.rgb({ r: 255, g: 128, b: 0 });
ax.rgb('#f80');
ax.rgb('#ff8800');
ax.rgb('rgb(255, 128, 0)');
```

### Nesting

Styles inherit from their enclosing scope and are restored when
the scope ends.

```ts
ax.red.bold(
    'Bold red ',
    ax.blue('Bold blue '),
    'Bold red again'
);
```

### Reset and inheritance

Use `not` to explicitly reset a style kind, and `inherit` to remove
a local declaration.

`ax.empty` inherits all styles. `ax.reset` resets all styles.

```ts
ax.red.bold.italic(
    'Bold Red ',
    ax.not.intensity('Italic Red'),
    ax.not('intensity', 'italic')('Normal Red')
    ax.not.fore('Bold Italic Default'),
    ax.reset('Unstyled')
    ax.reset.inherit.fore('Normal Red')
);
```

### Style Operations

`A.with(B)` combines two styles, with B taking precedence

`A.diff(B)` returns the style that represents the changes required to transition from A to B

`A.equals(B)` returns whether the two styles have equivalent style declarations.

```ts
const a = ax.bold.italic.red;
const b = ax.dim.blue;

const c = a.with(b); // Equivalent to ax.dim.italic.blue
const d = a.diff(b); // Equivalent to ax.dim.not.italic.blue

const e = a.with(a.diff(b)); // Rendering-equivalent to b
const f = b.with(b.diff(a)); // Rendering-equivalent to a

const g = a.with(a.diff(b)).diff(b); // Rendering-equivalent to ax.empty

// Equality
c.equals(ax.dim.italic.blue);     // true
d.equals(ax.dim.not.italic.blue); // true
e.equals(b);                      // true
f.equals(a);                      // true
g.equals(ax.empty);               // true

```

## Structure

A block groups content into a nested section.

A segment groups content into a distinct unit within the current section.

How blocks and segments are presented is determined by the writer.

```ts
ax.log(
    ax.segment(ax.bold('Application')),
    ax.block(
        ax.segment('Status: ', ax.green('Running')),
        ax.segment('Network'),
        ax.block(
            ax.segment('Host: localhost'),
            ax.segment('Port: 3000')
        )
    )
);
```

The Ansi writer will compile this as:
```
Application
  Status: Running
  Network
    Host: localhost
    Port: 3000
```

## Links

```ts
ax.link('https://example.com');
ax.link('https://example.com', 'Example');

ax.aqua(ax.link('https://example.com', 'Example'));
```

## Conditions
Environments store booleans or boolean functions, which allow conditional rendering
`let` extends the current environment, while `env` replaces the entire thing.

```ts
const message = ax
    .let({ debug: true })
    .either('debug')(
        ax.yellow('Development'),
        ax.green('Production')
    );
```

Conditions are evaluated at rendering time. They accept a boolean,
an environment key, or a predicate.

```ts
ax.if('debug')('Debug information');
ax.unless(() => vars.DEBUG)('Production');
ax.either(debug)(ax.yellow('Dev'), ax.green('Prod'));
```

The initial environment is supplied by the writer.

## Writers

Custom writers can be implemented by extending `ArtextWriterBase`.

The included ANSI writer is configurable using a fluent API.
Configuration methods return a new writer without modifying the original.

```ts
ax.ansi = ax.ansi.indent('    ');
ax.ansi = ax.ansi.indent('│ ').indentstyle(ax.gray);

ax.console = ax.ansi.plain(true);
```

Console output uses `ax.console`, falling back to `ax.ansi`
when no console writer is explicitly configured.

### ANSI configuration

| Method | Description |
| --- | --- |
| `plain(value = true)` | Disables ANSI styling and hyperlink sequences. |
| `indent(value)` | Sets the string used for each level of indentation. |
| `indentstyle(value?)` | Sets an independent style for indentation. When omitted, indentation inherits the surrounding style. |
| `rootblock(value = true)` | Treats the root content as a block. So child blocks are indented |
| `isolate(value = true)` | Isolates styling between logical lines so each can be rendered independently and you can use .split('\n') |


## TODO
`ax.inspect` => fully customizable value inspector.