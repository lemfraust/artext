import { ArtextColor, ArtextColorKind } from "../ArtextColors";
import { ArtextWriterBase, ArtextWriterEvent } from "../ArtextProcessing";
import { ArtextStyle, styles } from "../ArtextStyle";
import { ArtextEnvironment, ArtextStyleKind } from "../ArtextTypes";
import { freeze } from "../util";

type AnsiParams = (number | string)[];

const ansiStyleCode = (values: AnsiParams) => values.length ? `\x1b[${values.join(';')}m` : '';

// Ansi Params
const SPECIAL_COLOR_BASE = { fore: 0, back: 10 } as const;

const EXTENDED_COLOR_PREFIX = { fore: 38, back: 48, under: 58 } as const;

const ansiColorParams = (kind: ArtextColorKind, color: ArtextColor): AnsiParams => {
    if ('r' in color)
        return [EXTENDED_COLOR_PREFIX[kind], 2, color.r, color.g, color.b];
    else if (kind !== 'under' && color.i < 16)
        return [SPECIAL_COLOR_BASE[kind] + (color.i + (color.i < 8 ? 30 : 90 - 8))];
    else
        return [EXTENDED_COLOR_PREFIX[kind], 5, color.i];
};

const AnsiReset = {
    fore: 39,
    back: 49,
    under: 59,
    intensity: 22,
    italic: 23,
    underline: 24,
    overline: 55,
    strike: 29,
    blink: 25,
    inverse: 27,
    hidden: 28
} as const satisfies Record<ArtextStyleKind, number>;

const AnsiIntensity = {
    bold: [22, 1],
    dim: [22, 2],
    boldim: [22, 1, 2]
} as const;

const AnsiUnderline = {
    single: 4,
    double: '4:2',
    curly: '4:3',
    dotted: '4:4',
    dashed: '4:5'
} as const;

const AnsiFlags = {
    italic: 3,
    overline: 53,
    strike: 9,
    blink: 5,
    inverse: 7,
    hidden: 8
} as const;


const ansiParams = (style: ArtextStyle): AnsiParams => {
    const total: AnsiParams = [];

    for (const [kind, value] of style.entries()) {
        if (value === null) {
            total.push(AnsiReset[kind]);
        }
        else {
            switch (kind) {
                case 'fore': case 'back': case 'under': total.push(...ansiColorParams(kind, value.value)); break;
                case 'intensity': total.push(...AnsiIntensity[value.value]); break;
                case 'underline': total.push(AnsiUnderline[value.value]); break;
                default: total.push(AnsiFlags[kind]); break;
            }
        }
    };

    return total;
};

type AnsiState = 'start' | 'open' | 'closed';

type AnsiContext = {
    value: string;
    styles: ArtextStyle[];
    level: number;
    state: AnsiState;
    plain: boolean;
    indent: string;
    indentstyle?: ArtextStyle;
    isolate: boolean;
};

export type AnsiConfig = {
    env?: ArtextEnvironment,
    rootblock?: boolean;
    plain?: boolean;
    indent?: string;
    indentstyle?: ArtextStyle;
    isolate?: boolean;
};

export class AnsiWriter extends ArtextWriterBase<AnsiContext, string> {
    readonly #config: Readonly<AnsiConfig>;

    constructor(config: AnsiConfig = {}) {
        const frozen = freeze({ ...config, env: config.env === undefined ? undefined : freeze({ ...config.env }) });

        super(frozen.env);

        this.#config = frozen;
    }

    get config() { return this.#config; }


    create(): AnsiContext {
        return {
            value: '',
            styles: [styles.empty],
            level: this.#config.rootblock ? 0 : -1,
            state: 'start',
            plain: this.#config.plain ?? false,
            indent: this.#config.indent ?? '  ',
            indentstyle: this.#config.indentstyle,
            isolate: this.#config.isolate ?? false,
        };
    }

    block(ctx: AnsiContext, event: ArtextWriterEvent): void {
        this.#close(ctx);

        ctx.level += event === 'enter' ? 1 : -1;
    }

    segment(ctx: AnsiContext): void {
        this.#close(ctx);
    }

    #close(ctx: AnsiContext): void {
        if (ctx.state !== 'open') return;

        if (!ctx.plain && ctx.isolate) {
            const current = ctx.styles.at(-1)!;

            ctx.value += ansiStyleCode(ansiParams(current.diff(styles.empty)));
        }

        ctx.state = 'closed';
    }

    style(ctx: AnsiContext, event: ArtextWriterEvent, data: ArtextStyle): void {
        if (ctx.plain) return;

        const current = ctx.styles.at(-1)!;

        if (event === 'enter')
            ctx.styles.push(current.with(data));
        else
            ctx.styles.pop();

        if (!ctx.isolate || ctx.state === 'open') {
            const next = ctx.styles.at(-1)!;

            ctx.value += ansiStyleCode(ansiParams(current.diff(next)));
        }
    }

    link(ctx: AnsiContext, to: string, text: string): void {
        if (!text) return;

        if (ctx.plain)
            this.text(ctx, text);
        else
            this.text(ctx, `\x1b]8;;${to}\x1b\\${text}\x1b]8;;\x1b\\`);
    }

    text(ctx: AnsiContext, value: string): void {
        if (!value) return;

        if (ctx.state !== 'open') {
            if (ctx.state === 'closed')
                ctx.value += '\n';

            const indent = ctx.level > 0
                ? ctx.indent.repeat(ctx.level)
                : '';

            const current = ctx.styles.at(-1)!;
            const previous = ctx.isolate ? styles.empty : current;
            const indentstyle = indent ? ctx.indentstyle ?? current : current;

            if (!ctx.plain)
                ctx.value += ansiStyleCode(ansiParams(previous.diff(indentstyle)));

            ctx.value += indent;

            if (!ctx.plain)
                ctx.value += ansiStyleCode(ansiParams(indentstyle.diff(current)));

            ctx.state = 'open';
        }

        ctx.value += value;
    }

    finish(ctx: AnsiContext): string {
        return ctx.value;
    }

    new(config: AnsiConfig, overwrite: boolean = false): AnsiWriter {
        return new AnsiWriter(overwrite ? config : { ...this.config, ...config });
    }

    envbase(value: ArtextEnvironment) { return this.new({ env: value }); }

    rootblock(value: boolean = true) { return this.new({ rootblock: value }); };

    plain(value: boolean = true) { return this.new({ plain: value }); }

    isolate(value: boolean = true) { return this.new({ isolate: value }); }

    indent(value: string) { return this.new({ indent: value }); }

    indentstyle(value?: ArtextStyle) { return this.new({ indentstyle: value }); }

    static get default() { return this.#default; }; static #default = new AnsiWriter();
}
