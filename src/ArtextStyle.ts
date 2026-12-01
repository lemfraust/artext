import { ArtextColor, ArtextColorFunction, ArtextColorKind, ArtextNamedColor, ArtextRGBFunction, ArtextSpectrum, rgbFunctionMaker } from "./ArtextColors";
import { Artext, ArtextStyle, ArtextStyleKind, ArtextStyleParts, ArtextStyleScope, ArtextStyleSelector, ArtextStyleState, getStyleEntries } from "./ArtextTypes";
import { Callable, freeze } from "./util";

type ArtextStyleMode = 'reset' | 'inherit';

class ArtextStyleSelectorImpl extends Callable<(...kinds: ArtextStyleKind[]) => ArtextStyle> implements ArtextStyleSelector {
    #style: ArtextStyleImpl;
    #mode: ArtextStyleMode;

    constructor(style: ArtextStyleImpl, mode: ArtextStyleMode) {
        super((...kinds: ArtextStyleKind[]) => { return this.#select(...kinds); });

        this.#style = style;
        this.#mode = mode;
    }

    #select(...kinds: ArtextStyleKind[]): ArtextStyleImpl {
        const intended = this.#mode === 'inherit' ? undefined : null;

        if (kinds.every(kind => this.#style.state[kind] === intended))
            return this.#style;

        const state = { ...this.#style.state };

        for (const kind of kinds) {
            if (this.#mode === 'inherit')
                delete state[kind];
            else
                state[kind] = null;
        }

        return new ArtextStyleImpl(state);
    }

    get intensity(): ArtextStyle { return this.#select('intensity'); }
    get italic(): ArtextStyle { return this.#select('italic'); }
    get underline(): ArtextStyle { return this.#select('underline'); }
    get overline(): ArtextStyle { return this.#select('overline'); }
    get strike(): ArtextStyle { return this.#select('strike'); }
    get blink(): ArtextStyle { return this.#select('blink'); }
    get inverse(): ArtextStyle { return this.#select('inverse'); }
    get hidden(): ArtextStyle { return this.#select('hidden'); }
    get fore(): ArtextStyle { return this.#select('fore'); }
    get back(): ArtextStyle { return this.#select('back'); }
    get under(): ArtextStyle { return this.#select('under'); }
}

type MakeStyleArgs = { [K in ArtextStyleKind]: [kind: K, key: string, value: ArtextStyleParts[K]] }[ArtextStyleKind];

export class ArtextStyleImpl extends Callable<(...items: Artext[]) => ArtextStyleScope> implements ArtextStyle {
    #state: ArtextStyleState;

    constructor(state: ArtextStyleState = {}) {
        super((...elements: Artext[]) => (freeze({ type: 'style', data: this, items: freeze([...elements]) })));

        this.#state = freeze(state);
    }

    get state() { return this.#state; }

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
        return new ArtextStyleImpl({ ...this.#state, ...style.state });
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

        return new ArtextStyleImpl(change);
    }

    #combine(...[kind, key, value]: MakeStyleArgs): ArtextStyleImpl {
        const current = this.#state[kind];

        if (current?.key === key) return this;

        return new ArtextStyleImpl({ ...this.#state, [kind]: freeze({ key, value: freeze(value) }) });
    }

    #make(...args: MakeStyleArgs): ArtextStyleImpl { return this.#combine(...args); }

    #makeIndexColor(kind: ArtextColorKind): ArtextColorFunction<ArtextStyle> {
        return (color) => {
            const value = typeof color === 'string' ? ArtextColor.name(color) : ArtextColor.index(color);

            const key = ArtextColor.stringify(value);

            return this.#make(kind, key, value);
        };
    }

    #makeRGBColor(kind: ArtextColorKind): ArtextRGBFunction<ArtextStyle> {
        return rgbFunctionMaker((value, text) => this.#make(kind, text, value));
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

    static get empty() { return this.#empty; } static #empty = new ArtextStyleImpl;

    get reset(): ArtextStyle { return ArtextStyleImpl.#reset; } static #reset = new ArtextStyleImpl({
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

    get not(): ArtextStyleSelector { return new ArtextStyleSelectorImpl(this, 'reset'); }

    get inherit(): ArtextStyleSelector { return new ArtextStyleSelectorImpl(this, 'inherit'); }

    get bold(): ArtextStyle { return this.#combine('intensity', 'bold', 'bold'); }
    get dim(): ArtextStyle { return this.#combine('intensity', 'dim', 'dim'); }
    get boldim(): ArtextStyle { return this.#combine('intensity', 'boldim', 'boldim'); }

    get italic(): ArtextStyle { return this.#combine('italic', 'italic', true); }

    get underline(): ArtextStyle { return this.#combine('underline', 'underline', 'single'); }
    get single(): ArtextStyle { return this.#combine('underline', 'underline', 'single'); }
    get double(): ArtextStyle { return this.#combine('underline', 'underline', 'double'); }
    get curly(): ArtextStyle { return this.#combine('underline', 'underline', 'curly'); }
    get dotted(): ArtextStyle { return this.#combine('underline', 'underline', 'dotted'); }
    get dashed(): ArtextStyle { return this.#combine('underline', 'underline', 'dashed'); }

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

export const styles = freeze({
    empty: ArtextStyleImpl.empty,
    not: ArtextStyleImpl.empty.not,
    inherit: ArtextStyleImpl.empty.inherit,
    reset: ArtextStyleImpl.empty.reset,
    bold: ArtextStyleImpl.empty.bold,
    dim: ArtextStyleImpl.empty.dim,
    boldim: ArtextStyleImpl.empty.boldim,
    italic: ArtextStyleImpl.empty.italic,
    underline: ArtextStyleImpl.empty.underline,
    single: ArtextStyleImpl.empty.single,
    double: ArtextStyleImpl.empty.double,
    curly: ArtextStyleImpl.empty.curly,
    dotted: ArtextStyleImpl.empty.dotted,
    dashed: ArtextStyleImpl.empty.dashed,
    overline: ArtextStyleImpl.empty.overline,
    strike: ArtextStyleImpl.empty.strike,
    blink: ArtextStyleImpl.empty.blink,
    inverse: ArtextStyleImpl.empty.inverse,
    hidden: ArtextStyleImpl.empty.hidden,
    fore: ArtextStyleImpl.empty.fore,
    back: ArtextStyleImpl.empty.back,
    under: ArtextStyleImpl.empty.back,
    ...ArtextStyleImpl.empty.fore
});

