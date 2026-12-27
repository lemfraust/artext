# artext

Structured text styling and formatting with extensible rendering.

---

## Usage

```ts
import { ax } from 'artext';

ax.log(ax.green`Artext`);

ax.log`Hello ${ax.bold.blue`World`}!`;

ax.with(({ ansi }) => ({ ansi: ansi.rootblock() })).log(
    ax.bold.aqua`Server`,
    ax.block(
        ax.segment`Host: ${ax.green`localhost`}`,
        ax.segment`Port: ${ax.yellow`3000`}`
    )
);
```

Artext composes text into a structure that is rendered by a writer.
Items can be strings, links, scopes, or arrays of items.

Adjacent text items are concatenated without implicit spacing.

- `ax.ansi(...items)` returns an Ansi string.
- `ax.plain(...items)` returns a plain text string.
- `ax.log(...items)` writes to `console.log` and returns the original Artext items.
- `ax.error(...items)` writes to `console.error` and returns the original Artext items.

## Composition

All `ArtextCall` instances support ordinary function calls and
tagged template literals, including styles, scope constructors,
writers, and console output methods.

```ts
// Equivalent expressions
ax.aqua('Hello ', ax.red('world'), '!');
ax.aqua`Hello ${ax.red`world`}!`;
```

Unlike ordinary template literals, tagged template interpolations
retain their structure rather than being converted to strings.

The `ax` instance itself is callable and returns an array of items
without introducing a scope.

```ts
const message = ax`Hello ${ax.red`world`}!`;

ax.log(message);
```

Console output methods render and output the supplied content
while returning the original structured Artext items.

```ts
const message = ax.error`${ax.red.bold`Error`}: Connection failed`;

const report = ax.plain(message);
```

Content retains its structure and can be composed further or
rendered across different instances and writers.

## Styles

Styles are immutable, callable, chainable, and reusable.

```ts
ax.bold.red`Hello`;
ax.italic.white.back.navy`Hello`;

const intense = ax.bold.red;

ax.error(intense`Invalid input`);
```

### Style Kinds and Modifiers

A style consists of independently controlled components called kinds.
Modifiers assign values to these kinds.

Modifiers of the same kind replace one another, while modifiers
of different kinds can be combined.

| Kind | Modifiers |
| --- | --- |
| `intensity` | `.bold`, `.dim`, `.boldim` |
| `italic` | `.italic` |
| `underline` | `.underline`, `.single`, `.double`, `.curly`, `.dotted`, `.dashed` |
| `overline` | `.overline` |
| `strike` | `.strike` |
| `blink` | `.blink` |
| `inverse` | `.inverse` |
| `hidden` | `.hidden` |
| `fore` | Foreground color spectrum |
| `back` | Background color spectrum |
| `under` | Underline color spectrum |

```ts
ax.bold.dim;     // Dim
ax.bold.italic;  // Bold and italic
ax.double.curly; // Curly underline
```

`.boldim` combines bold and dim intensity.
`.underline` is equivalent to `.single`.

### Colors

Foreground (`fore`), background (`back`), and underline (`under`)
provide identical color spectra. Foreground colors can also be
accessed directly on any style.

```ts
ax.red;
ax.fore.red;
ax.back.red;
ax.under.red;

ax.curly.white.back.navy.under.aqua`Hello`;
```

Each spectrum supports named colors, indexed colors (0–255),
and RGB colors.

The 16 named colors are:

`black`, `maroon`, `green`, `olive`, `navy`, `purple`, `teal`,
`silver`, `gray`, `red`, `lime`, `yellow`, `blue`, `fuchsia`,
`aqua`, `white`.

```ts
// Three ways to specify indexed color 9 (red)
ax.red;
ax.color('red');
ax.color(9);

// Five ways to specify RGB color #ff8800
ax.rgb(255, 136, 0);
ax.rgb({ r: 255, g: 136, b: 0 });
ax.rgb('#f80');
ax.rgb('#ff8800');
ax.rgb('rgb(255, 136, 0)');
```

### Nesting

Styles inherit unspecified kinds from their enclosing style scope.
The enclosing style is restored when the nested scope ends.

```ts
ax.red.bold`Bold red ${ax.blue`Bold blue`} Bold red again`;
```

### Reset and Inheritance

Each style kind can be assigned a value, explicitly reset,
or left to inherit from its enclosing style.

Use `not` to explicitly reset a kind to its default value,
and `inherit` to remove a local declaration.

Both selectors operate on style kinds rather than individual
modifiers. For example, `.not.intensity` resets bold, dim,
or boldim.

Multiple kinds can be selected in a single invocation.

```ts
ax.not.intensity;
ax.not('intensity', 'italic');

ax.red.bold.inherit.fore;
ax.reset.inherit('fore', 'back');
```

`ax.empty` inherits all kinds. `ax.reset` explicitly resets all kinds.

```ts
ax.red.bold.italic(
    'Bold Italic Red ',
    ax.not.intensity`Italic Red `,
    ax.not('intensity', 'italic')`Normal Red `,
    ax.not.fore`Bold Italic Default `,
    ax.reset`Unstyled `,
    ax.reset.inherit.fore`Normal Red`
);
```

### Style Operations

`A.with(B)` combines two styles, with declarations in B taking precedence.

`A.diff(B)` returns the style representing the changes required
to transition from A to B.

`A.clear(value, ...kinds)` returns a new style with the specified
kinds explicitly reset (`null`) or removed (`undefined`).

`A.equals(B)` returns whether the two styles have equivalent
style declarations.

All style operations leave the original styles unchanged.
Operations that do not change any declarations may return
the original style.

```ts
const a = ax.bold.italic.red;
const b = ax.dim.blue;

const c = a.with(b); // Equivalent to ax.dim.italic.blue
const d = a.diff(b); // Equivalent to ax.dim.not.italic.blue

const e = a.with(d);                   // Rendering-equivalent to b
const f = e.clear(undefined, 'italic'); // Equivalent to b
const g = b.with(b.diff(a));            // Equivalent to a
const h = e.diff(b);                    // Equivalent to ax.empty

const i = a.clear(null, 'fore', 'italic');      // Equivalent to ax.bold.not('fore', 'italic')
const j = a.clear(undefined, 'fore', 'italic'); // Equivalent to ax.bold

// Equality
c.equals(ax.dim.italic.blue);           // true
d.equals(ax.dim.not.italic.blue);       // true
e.equals(b);                           // false
f.equals(b);                           // true
g.equals(a);                           // true
h.equals(ax.empty);                    // true
i.equals(ax.bold.not('fore', 'italic')); // true
j.equals(ax.bold);                     // true
i.equals(j);                           // false
```

Rendering equivalence does not imply declaration equality.
An explicitly reset kind and an inherited kind may render
identically in isolation but behave differently within an
enclosing style.

## Structure

A block groups content into a nested section.

A segment groups content into a distinct unit within the current section.

How blocks and segments are presented is determined by the writer.

```ts
ax.log(
    ax.segment(ax.bold`Application`),
    ax.block(
        ax.segment`Status: ${ax.green`Running`}`,
        ax.segment`Network`,
        ax.block(
            ax.segment`Host: localhost`,
            ax.segment`Port: 3000`
        )
    )
);
```

The Ansi writer renders blocks using indentation and segments
using logical line boundaries.

```text
Application
  Status: Running
  Network
    Host: localhost
    Port: 3000
```

## Links

Links consist of a destination and optional display text.
When display text is omitted, the destination is used.

```ts
ax.link('https://example.com');
ax.link('https://example.com', 'Example');

ax.aqua`Visit ${ax.link('https://example.com', 'Example')}`;
```

The Ansi writer renders links using OSC 8 hyperlinks.
Hyperlink appearance and support depend on the terminal.

## Conditional Rendering

Conditions allow content to be selected at rendering time.

### Environments

An environment is a collection of named booleans or predicates.
The initial environment is supplied by the writer and defaults to `{}`.

- `ax.let(environment)(...items)` extends the current environment.
- `ax.env(environment)(...items)` replaces the current environment.

Both apply to the content within their scope.

### Conditions

A condition can be a boolean, an environment key, or a predicate
that receives the current environment. An unknown environment
key evaluates to false.

- `ax.if(condition)(...items)` selects items when the condition is true.
- `ax.unless(condition)(...items)` selects items when the condition is false.
- `ax.either(condition)(items, otherwise)` selects between two alternatives.

```ts
ax.if(true)('Always rendered');
ax.if('debug')('Debug information');
ax.unless('debug')('Production');
ax.if(env => env.debug === true)('Debug enabled');
```

Each alternative passed to `either` is an item, which may itself
be an array or scope.

```ts
const message = ax.either('debug')(
    ax.yellow`Development`,
    ax.green`Production`
);

ax.log(ax.let({ debug: true })(message));  // Development
ax.log(ax.let({ debug: false })(message)); // Production
ax.log(ax.env({})(message));              // Production
```

## Instances

The exported `ax` is the default Artext instance.

Instances are callable, immutable, and independently configurable.
All instances expose the same composition and styling API.

`ax.from(config)` creates an instance using the default configuration
as its starting point.

`ax.with(config)` creates an instance using the current instance's
configuration as its starting point.

Neither operation modifies the original instance.

```ts
const app = ax.from({
    ansi: ax.ansi.indent('    '),
    envbase: { debug: true }
});

const prod = app.with({
    envbase: { debug: false }
});
```

### Configuration

All configuration properties are optional.

| Property | Description |
| --- | --- |
| `ansi` | Writer used by `.ansi()`. Defaults to the standard Ansi writer. |
| `plain` | Writer used by `.plain()`. Defaults to the instance's Ansi writer with styling disabled. |
| `console` | Shared formatter or an object containing separate `log` and `error` formatters. Defaults to the instance's Ansi writer. |
| `envbase` | Initial environment override applied to the instance's Ansi writer. |

When `envbase` is omitted, the Ansi writer retains its own
initial environment.

The plain writer inherits the configured Ansi writer unless
explicitly supplied. Styling is always disabled on the plain
writer.

Explicitly configured plain writers and console formatters
retain their own initial environments.


```ts
const message = ax`Server ${ax.green`running`}${ax.if('debug')(' [DEBUG]')}`;

app.log(message);  // Server running [DEBUG]
prod.log(message); // Server running
```

Console formatters produce strings that are passed to the
corresponding console methods.

A single formatter can be shared by both methods, or separate
formatters can be configured for each.

```ts
const plain = ax.with(({ ansi }) => ({
    console: ansi.plain()
}));

const mixed = ax.with(({ ansi }) => ({
    console: {
        log: ansi.plain(),
        error: ansi
    }
}));
```

Both `log` and `error` return the original Artext items rather
than the formatted string, allowing logged content to be reused
or rendered again.

```ts
const message = ax.log`Hello, ${ax.red.bold`World`}!`;

const output = ax.ansi(message);
const plain = ax.ansi.plain()(message);
```

Configuration properties can be removed by explicitly assigning
`undefined` when deriving an instance.

```ts
app.with({ ansi: undefined });    // Restore the default Ansi writer
app.with({ plain: undefined }); // Restore plain writer fallback
app.with({ console: undefined }); // Restore console formatter fallback
app.with({ envbase: undefined }); // Remove the environment override
```

Removing an environment override does not modify the environment
already configured on the retained writer.

### Configuration Callbacks

Both `from` and `with` accept a configuration object or a function
that receives the current instance's resolved configuration and
returns a configuration object.

```ts
const app = ax.with(({ ansi }) => ({
    ansi: ansi.indent('    ').indentstyle(ax.gray)
}));

const plain = app.with(({ ansi }) => ({
    console: ansi.plain()
}));
```

Callbacks always receive the current instance's resolved configuration,
regardless of whether `from` or `with` is used.

```ts
// Retains the existing configuration
app.with(({ ansi }) => ({ ansi: ansi.isolate() }));

// Starts from defaults, carrying over the specified writer
app.from(({ ansi }) => ({ ansi: ansi.isolate() }));
```

Instances can also be configured for a single operation.

```ts
ax.with(({ ansi }) => ({ ansi: ansi.rootblock() })).log(
    ax.bold`Application`,
    ax.block(
        ax.segment`Status: ${ax.green`Running`}`,
        ax.segment`Port: ${ax.yellow`3000`}`
    )
);
```

## Writers

Writers render Artext structures into their respective output formats.

Custom writers can be implemented by extending `ArtextWriterBase`.

The included Ansi writer is configurable using a fluent API.
Configuration methods return a new writer without modifying the original.

```ts
const writer = ax.ansi
    .indent('│ ')
    .indentstyle(ax.gray)
    .envbase({ debug: true });

const output = writer`Hello ${ax.red`world`}!`;
```

Writers can be used directly or supplied through an instance's
configuration.

```ts
const app = ax.with(({ ansi }) => ({
    ansi: ansi.indent('    '),
    console: ansi.plain()
}));
```

In this example, `app.ansi()` produces styled Ansi output,
while `app.log()` and `app.error()` produce plain text.

The instance's plain writer preserves structural formatting
and conditional rendering without Ansi styling or hyperlinks.

```ts
const app = ax.with(({ ansi }) => ({
    plain: ansi.indent('    ')
}));

const output = app.plain`Hello ${ax.red`world`}!`;
```

### Ansi Configuration

| Method | Description |
| --- | --- |
| `plain(value = true)` | Disables Ansi styling and hyperlink sequences. |
| `indent(value)` | Sets the string used for each level of indentation. |
| `indentstyle(value?)` | Sets an independent style for indentation. When omitted, indentation inherits the surrounding style. |
| `rootblock(value = true)` | Treats the root content as a block, allowing child blocks to be indented. |
| `isolate(value = true)` | Isolates styling between logical lines, allowing each logical line to be rendered independently. |
| `envbase(value)` | Sets the writer's initial environment. |

Use `.indentstyle(ax.empty)` to render indentation without styling.

Isolation applies to logical line boundaries, not newline characters
embedded within strings.

Ansi styling support depends on the terminal.

## TODO

- `ax.inspect` — Fully customizable value inspection.