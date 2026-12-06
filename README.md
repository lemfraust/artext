# artext

Structured text styling and formatting with extensible rendering.

---

## Usage

```ts
import { ax } from 'artext';

ax.log(ax.green('Artext'));

ax.log(ax.red('Hello'), ', ', ax.bold.blue('World'), '!');

ax.log(
    ax.bold.aqua('Server'),
    ax.block(
        ax.segment('Host: ', ax.green('localhost')),
        ax.segment('Port: ', ax.yellow('3000'))
    )
);
```

Artext composes text into a structure that is rendered by a writer.
Items can be strings, links, scopes, or arrays of items, and are
concatenated without implicit spacing.

- `ax.ansi(...items)` returns an ANSI string.
- `ax.log(...items)` writes to `console.log`.
- `ax.error(...items)` writes to `console.error`.

## Styles

Styles are immutable, callable, chainable, and reusable.

```ts
ax.bold.red('Hello');
ax.italic.white.back.navy('Hello');

const intense = ax.bold.red;

ax.error(intense('Invalid input'));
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

### Colors

Foreground (`fore`), background (`back`), and underline (`under`)
provide identical color spectra. Foreground colors can also be
accessed directly on any style.

```ts
ax.red;
ax.fore.red;
ax.back.red;
ax.under.red;

ax.curly.white.back.navy.under.aqua('Hello');
```

Each spectrum supports named colors, indexed colors (0–255),
and RGB colors.

The 16 named colors are:

`black`, `maroon`, `green`, `olive`, `navy`, `purple`, `teal`,
`silver`, `gray`, `red`, `lime`, `yellow`, `blue`, `fuchsia`,
`aqua`, `white`.

```ts
// Three ways to specify indexed color '9'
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
ax.red.bold(
    'Bold red ',
    ax.blue('Bold blue '),
    'Bold red again'
);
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
    ax.not.intensity('Italic Red '),
    ax.not('intensity', 'italic')('Normal Red '),
    ax.not.fore('Bold Italic Default '),
    ax.reset('Unstyled '),
    ax.reset.inherit.fore('Normal Red')
);
```

### Style Operations

`A.with(B)` combines two styles, with declarations in B taking precedence.

`A.diff(B)` returns the style representing the changes required
to transition from A to B.

`A.clear(value, ...kinds)` returns a style with the specified
kinds explicitly reset (`null`) or removed (`undefined`).

`A.equals(B)` returns whether the two styles have equivalent
style declarations.

All style operations leave the original styles unchanged.

```ts
const a = ax.bold.italic.red;
const b = ax.dim.blue;

const c = a.with(b); // Equivalent to ax.dim.italic.blue
const d = a.diff(b); // Equivalent to ax.dim.not.italic.blue

const e = a.with(a.diff(b)); // Rendering-equivalent to b
const f = b.with(b.diff(a)); // Equivalent to a

const g = e.diff(b); // Equivalent to ax.empty

const h = a.clear(null, 'fore', 'italic');      // Equivalent to ax.bold.not('fore', 'italic')
const i = a.clear(undefined, 'fore', 'italic'); // Equivalent to ax.bold
const j = e.clear(undefined, 'italic');         // Equivalent to b

// Equality
c.equals(ax.dim.italic.blue);            // true
d.equals(ax.dim.not.italic.blue);        // true
e.equals(b);                             // false (italic is explicitly reset)
f.equals(a);                             // true
g.equals(ax.empty);                      // true
h.equals(ax.bold.not('fore', 'italic')); // true
i.equals(ax.bold);                       // true
h.equals(i);                             // false
j.equals(b);                             // true

```

Rendering equivalence does not imply equality. An explicitly
reset kind and an inherited kind may render identically in
isolation but behave differently within an enclosing style.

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

The built-in Ansi writer renders blocks using indentation and segments
using logical line boundaries.

```text
Application
  Status: Running
  Network
    Host: localhost
    Port: 3000
```

## Links

Links consist of a destination and an optional display text.
When display text is omitted, the destination is used.

```ts
ax.link('https://example.com');
ax.link('https://example.com', 'Example');

ax.aqua(ax.link('https://example.com', 'Example'));
```

The Ansi writer renders links using OSC 8 hyperlinks.
Hyperlink appearance and support depend on the terminal.

## Conditional Rendering

Conditions allow content to be selected at rendering time.

### Environments

An environment is a collection of named booleans or predicates.
The initial environment is supplied by the writer.

- `ax.let(environment)(...items)` extends the current environment.
- `ax.env(environment)(...items)` replaces the current environment.

Both apply to the content within their scope.

### Conditions

A condition can be a boolean, an environment key, or a predicate
that receives the current environment. An unknown environment
key evaluates to false.

- `ax.if(condition)(...items)` renders items when the condition is true.
- `ax.unless(condition)(...items)` renders items when the condition is false.
- `ax.either(condition)(items, otherwise)` selects between two alternatives.

```ts
ax.if(true)('Always rendered');
ax.if('debug')('Debug information');
ax.unless(env => env.debug === true)('Production');
```

Each alternative passed to `either` is an item, which may itself
be an array or scope.

```ts
const message = ax.either('debug')(
    ax.yellow('Development'),
    ax.green('Production')
);

ax.log(ax.let({ debug: true })(message));  // Development
ax.log(ax.let({ debug: false })(message)); // Production
ax.log(ax.env({})(message));              // Production
```

## Writers

Writers render Artext structures into their respective output formats.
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

```ts
ax.console = undefined; // Resume using ax.ansi
ax.ansi = undefined;    // Restore the default ANSI writer
```

### Ansi Configuration

| Method | Description |
| --- | --- |
| `plain(value = true)` | Disables ANSI styling and hyperlink sequences. |
| `indent(value)` | Sets the string used for each level of indentation. |
| `indentstyle(value?)` | Sets an independent style for indentation. When omitted, indentation inherits the surrounding style. |
| `rootblock(value = true)` | Treats the root content as a block. |
| `isolate(value = true)` | Isolates styling across logical line boundaries, allowing each logical line to be rendered independently. |

Use `.indentstyle(ax.empty)` to render indentation without styling.

Isolation applies to logical line boundaries, not newline characters
embedded within strings.

ANSI styling support depends on the terminal.

## TODO

- `ax.inspect` — Fully customizable value inspection.