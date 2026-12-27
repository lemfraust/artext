import { ArtextCall } from "./ArtextCall";
import {
    ArtextColor,
    ArtextNamedColor,
    rgbFunctionMaker,
    type ArtextColorFunction,
    type ArtextColorKind,
    type ArtextRGBFunction,
    type ArtextSpectrum
} from "./ArtextColors";
import {
    getStyleEntries,
    type ArtextStyleKind,
    type ArtextStyleParts,
    type ArtextStyleScope,
    type ArtextStyleState
} from "./ArtextTypes";
import { Callable, freeze } from "./util";

type MakeStyleArgs = { [K in ArtextStyleKind]: [kind: K, key: string, value: ArtextStyleParts[K]] }[ArtextStyleKind];


export class ArtextStyle extends ArtextCall<ArtextStyleScope> {
    #state: ArtextStyleState = freeze({});

    constructor() {
        super((...items) => freeze({ type: 'style', data: this, items: freeze(items) }));
    }


    static #new(state: ArtextStyleState): ArtextStyle {
        const style = new ArtextStyle();

        style.#state = freeze(state);

        return style;
    }

    get state(): Readonly<ArtextStyleState> { return this.#state; }

    entries() { return getStyleEntries(this.#state); }

    equals(style: ArtextStyle): boolean {
        const kinds = new Set([...Object.keys(this.#state), ...Object.keys(style.state)] as ArtextStyleKind[]);

        for (const kind of kinds) {
            const a = this.#state[kind];
            const b = style.state[kind];

            if ((a === null) !== (b === null) || a?.key !== b?.key)
                return false;
        }

        return true;
    }

    with(style: ArtextStyle): ArtextStyle {
        if (this === style || style === ArtextStyle.#empty)
            return this;
        else if (this === ArtextStyle.#empty)
            return style;
        else
            return ArtextStyle.#new({ ...this.#state, ...style.state });
    }

    diff(to: ArtextStyle): ArtextStyle {
        const change: any = {};

        const kinds = new Set([...Object.keys(this.#state), ...Object.keys(to.state),] as ArtextStyleKind[]);

        for (const kind of kinds) {
            const before = this.#state[kind];

            const after = to.state[kind];

            if (before?.key === after?.key) continue;

            change[kind] = after ?? null;
        }

        return ArtextStyle.#new(change);
    }

    clear(value: null | undefined, ...kinds: ArtextStyleKind[]): ArtextStyle {
        let state = this.#state;

        for (const kind of kinds) {
            if (state[kind] !== value) {
                if (state === this.#state)
                    state = { ...state };

                if (value === null)
                    state[kind] = null;
                else
                    delete state[kind];
            }
        }

        return state === this.#state ? this : ArtextStyle.#new(state);
    }


    #combine(...[kind, key, value]: MakeStyleArgs): ArtextStyle {
        const current = this.#state[kind];

        if (current?.key === key) return this;

        return ArtextStyle.#new({ ...this.#state, [kind]: freeze({ key, value: freeze(value) }) });
    }

    #makeIndexColor(kind: ArtextColorKind): ArtextColorFunction<ArtextStyle> {
        return (color) => {
            const value = typeof color === 'string' ? ArtextColor.name(color) : ArtextColor.index(color);

            const key = ArtextColor.stringify(value);

            return this.#combine(kind, key, value);
        };
    }

    #makeRGBColor(kind: ArtextColorKind): ArtextRGBFunction<ArtextStyle> {
        return rgbFunctionMaker((value, text) => this.#combine(kind, text, value));
    }

    #makeArtextSpectrum(kind: ArtextColorKind): ArtextSpectrum<ArtextStyle> {
        const makeColor = this.#makeIndexColor(kind);
        const makeRGB = this.#makeRGBColor(kind);

        const spectrum = { color: makeColor, rgb: makeRGB };

        for (const [index, name] of ArtextNamedColor.entries()) {
            Object.defineProperty(spectrum, name, {
                enumerable: true,
                get: () => makeColor(index)
            });
        }

        return freeze(spectrum as ArtextSpectrum<ArtextStyle>);
    }


    static get empty() { return ArtextStyle.#empty; } static #empty = new ArtextStyle;

    get reset(): ArtextStyle { return ArtextStyle.#reset; } static #reset = ArtextStyle.#new({
        fore: null,
        back: null,
        under: null,
        intensity: null,
        italic: null,
        underline: null,
        overline: null,
        strike: null,
        blink: null,
        inverse: null,
        hidden: null
    } satisfies Record<ArtextStyleKind, null>);

    get not(): ArtextStyleSelector { return new ArtextStyleSelector(this, null); }

    get inherit(): ArtextStyleSelector { return new ArtextStyleSelector(this, undefined); }

    get bold(): ArtextStyle { return this.#combine('intensity', 'bold', 'bold'); }
    get dim(): ArtextStyle { return this.#combine('intensity', 'dim', 'dim'); }
    get boldim(): ArtextStyle { return this.#combine('intensity', 'boldim', 'boldim'); }

    get italic(): ArtextStyle { return this.#combine('italic', 'italic', true); }

    get underline(): ArtextStyle { return this.single; }
    get single(): ArtextStyle { return this.#combine('underline', 'single', 'single'); }
    get double(): ArtextStyle { return this.#combine('underline', 'double', 'double'); }
    get curly(): ArtextStyle { return this.#combine('underline', 'curly', 'curly'); }
    get dotted(): ArtextStyle { return this.#combine('underline', 'dotted', 'dotted'); }
    get dashed(): ArtextStyle { return this.#combine('underline', 'dashed', 'dashed'); }

    get overline(): ArtextStyle { return this.#combine('overline', 'overline', true); }
    get strike(): ArtextStyle { return this.#combine('strike', 'strike', true); }
    get blink(): ArtextStyle { return this.#combine('blink', 'blink', true); }
    get inverse(): ArtextStyle { return this.#combine('inverse', 'inverse', true); }
    get hidden(): ArtextStyle { return this.#combine('hidden', 'hidden', true); }

    get fore() { return this.#fore ??= this.#makeArtextSpectrum('fore'); } #fore?: ArtextSpectrum<ArtextStyle>;
    get back() { return this.#back ??= this.#makeArtextSpectrum('back'); } #back?: ArtextSpectrum<ArtextStyle>;
    get under() { return this.#under ??= this.#makeArtextSpectrum('under'); } #under?: ArtextSpectrum<ArtextStyle>;

    get black(): ArtextStyle { return this.fore.black; }
    get maroon(): ArtextStyle { return this.fore.maroon; }
    get green(): ArtextStyle { return this.fore.green; }
    get olive(): ArtextStyle { return this.fore.olive; }
    get navy(): ArtextStyle { return this.fore.navy; }
    get purple(): ArtextStyle { return this.fore.purple; }
    get teal(): ArtextStyle { return this.fore.teal; }
    get silver(): ArtextStyle { return this.fore.silver; }
    get gray(): ArtextStyle { return this.fore.gray; }
    get red(): ArtextStyle { return this.fore.red; }
    get lime(): ArtextStyle { return this.fore.lime; }
    get yellow(): ArtextStyle { return this.fore.yellow; }
    get blue(): ArtextStyle { return this.fore.blue; }
    get fuchsia(): ArtextStyle { return this.fore.fuchsia; }
    get aqua(): ArtextStyle { return this.fore.aqua; }
    get white(): ArtextStyle { return this.fore.white; }

    get color() { return this.fore.color; }
    get rgb() { return this.fore.rgb; }
}

export class ArtextStyleSelector extends Callable<(...kinds: ArtextStyleKind[]) => ArtextStyle> {
    constructor(style: ArtextStyle, value: null | undefined) {
        super((...kinds: ArtextStyleKind[]) => style.clear(value, ...kinds));
    }

    get intensity(): ArtextStyle { return this('intensity'); }
    get italic(): ArtextStyle { return this('italic'); }
    get underline(): ArtextStyle { return this('underline'); }
    get overline(): ArtextStyle { return this('overline'); }
    get strike(): ArtextStyle { return this('strike'); }
    get blink(): ArtextStyle { return this('blink'); }
    get inverse(): ArtextStyle { return this('inverse'); }
    get hidden(): ArtextStyle { return this('hidden'); }
    get fore(): ArtextStyle { return this('fore'); }
    get back(): ArtextStyle { return this('back'); }
    get under(): ArtextStyle { return this('under'); }
}

export const styles = freeze({
    empty: ArtextStyle.empty,
    not: ArtextStyle.empty.not,
    inherit: ArtextStyle.empty.inherit,
    reset: ArtextStyle.empty.reset,
    bold: ArtextStyle.empty.bold,
    dim: ArtextStyle.empty.dim,
    boldim: ArtextStyle.empty.boldim,
    italic: ArtextStyle.empty.italic,
    underline: ArtextStyle.empty.underline,
    single: ArtextStyle.empty.single,
    double: ArtextStyle.empty.double,
    curly: ArtextStyle.empty.curly,
    dotted: ArtextStyle.empty.dotted,
    dashed: ArtextStyle.empty.dashed,
    overline: ArtextStyle.empty.overline,
    strike: ArtextStyle.empty.strike,
    blink: ArtextStyle.empty.blink,
    inverse: ArtextStyle.empty.inverse,
    hidden: ArtextStyle.empty.hidden,
    fore: ArtextStyle.empty.fore,
    back: ArtextStyle.empty.back,
    under: ArtextStyle.empty.under,
    ...ArtextStyle.empty.fore
});

