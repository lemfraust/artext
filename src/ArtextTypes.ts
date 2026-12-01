import { ArtextColor, ArtextSpectrum } from "./ArtextColors";
import { freeze } from "./util";

export type ArtextIntensity = 'dim' | 'bold' | 'boldim';

export type ArtextUnderline = | 'single' | 'double' | 'curly' | 'dotted' | 'dashed';

export type ArtextStyleParts = {
    fore: ArtextColor;
    back: ArtextColor;
    under: ArtextColor;
    intensity: ArtextIntensity;
    italic: true;
    underline: ArtextUnderline;
    overline: true;
    strike: true;
    blink: true;       // 'slow' | 'fast';
    inverse: true;
    hidden: true;
};

export type ArtextStyleKind = keyof ArtextStyleParts;

export type ArtextStyleValue<T> = { key: string | number | boolean, value: T; };

export type ArtextStyleState = { [Style in ArtextStyleKind]?: ArtextStyleValue<ArtextStyleParts[Style]> | null };

export type ArtextConditionFunction = (env: Readonly<ArtextEnvironment>) => boolean;

export type ArtextEnvironment = Record<string, boolean | ArtextConditionFunction>;

export type ArtextEnvironmentConfig = { env: ArtextEnvironment; replace: boolean; };

export type ArtextConditionValue = boolean | string | ArtextConditionFunction;

export type ArtextCondition = { on: ArtextConditionValue, equals: boolean; };

// Artext
export type ArtextLink = { type: 'link', to: string, text: string; };

export type ArtextScope<T extends string, D = undefined> = { type: T, data: D, items: Artext[]; };

export type ArtextBlockScope = ArtextScope<'block'>;

export type ArtextSegmentScope = ArtextScope<'segment'>;

export type ArtextEnvironmentScope = ArtextScope<'env', ArtextEnvironmentConfig>;

export type ArtextConditionalScope = ArtextScope<'condition', ArtextCondition> & { otherwise: Artext[]; };

export type ArtextStyleScope = ArtextScope<'style', ArtextStyle>;

export type Artext = string | ArtextLink | ArtextBlockScope | ArtextSegmentScope | ArtextStyleScope | ArtextEnvironmentScope | ArtextConditionalScope | Artext[];


export interface ArtextStyleSelector {
    (...kinds: ArtextStyleKind[]): ArtextStyle;

    readonly intensity: ArtextStyle;
    readonly italic: ArtextStyle;
    readonly underline: ArtextStyle;
    readonly strike: ArtextStyle;
    readonly blink: ArtextStyle;
    readonly inverse: ArtextStyle;
    readonly hidden: ArtextStyle;

    readonly fore: ArtextStyle;
    readonly back: ArtextStyle;
    readonly under: ArtextStyle;
}

export interface ArtextStyle extends ArtextSpectrum<ArtextStyle> {
    (...elements: Artext[]): ArtextStyleScope;

    get state(): ArtextStyleState;

    entries(): IterableIterator<ArtextStyleArgs>;

    equals(style: ArtextStyle): boolean;

    with(style: ArtextStyle): ArtextStyle;

    diff(to: ArtextStyle): ArtextStyle;

    readonly reset: ArtextStyle;

    readonly not: ArtextStyleSelector;
    readonly inherit: ArtextStyleSelector;

    readonly bold: ArtextStyle;
    readonly dim: ArtextStyle;
    readonly boldim: ArtextStyle;

    readonly italic: ArtextStyle;
    readonly underline: ArtextStyle;
    readonly single: ArtextStyle;
    readonly double: ArtextStyle;
    readonly curly: ArtextStyle;
    readonly dotted: ArtextStyle;
    readonly dashed: ArtextStyle;
    readonly overline: ArtextStyle;
    readonly strike: ArtextStyle;
    readonly blink: ArtextStyle;
    readonly inverse: ArtextStyle;
    readonly hidden: ArtextStyle;

    readonly fore: ArtextSpectrum<ArtextStyle>;
    readonly back: ArtextSpectrum<ArtextStyle>;
    readonly under: ArtextSpectrum<ArtextStyle>;
};


// Util
export type ArtextStyleArgs = { [K in ArtextStyleKind]: [kind: K, style: ArtextStyleValue<ArtextStyleParts[K]> | null] }[ArtextStyleKind];

export function* getStyleEntries(change: ArtextStyleState): IterableIterator<ArtextStyleArgs> {
    for (const kind of Object.keys(change) as ArtextStyleKind[]) {
        const style = change[kind];

        if (style !== undefined)
            yield [kind, style] as ArtextStyleArgs;
    }
}

export const createLink = (to: string, text: string = to): ArtextLink => freeze({ type: 'link', to, text });

export const createBlockScope = (...items: Artext[]): ArtextBlockScope => freeze({ type: 'block', data: undefined, items: freeze(items) });

export const createSegmentScope = (...items: Artext[]): ArtextSegmentScope => freeze({ type: 'segment', data: undefined, items: freeze(items) });


const createEnviornmentScope = (env: ArtextEnvironment, replace: boolean) => {
    const data = freeze({ env: freeze({ ...env }), replace });

    return (...items: Artext[]): ArtextEnvironmentScope => freeze({ type: 'env', data, items: freeze(items) });
};
export const createEnvScope = (env: ArtextEnvironment) => createEnviornmentScope(env, true);

export const createLetScope = (env: ArtextEnvironment) => createEnviornmentScope(env, false);


const createConditionalScope = (on: ArtextConditionValue, equals: boolean) =>
    (items: Artext, otherwise: Artext): ArtextConditionalScope => freeze({
        type: 'condition',
        data: freeze({ on, equals }),
        items: freeze(Array.isArray(items) ? [...items] : [items]),
        otherwise: freeze(Array.isArray(otherwise) ? [...otherwise] : [otherwise])
    });

const createSoloConditionalScope = (on: ArtextConditionValue, equals: boolean) => {
    const cond = createConditionalScope(on, equals);
    return (...items: Artext[]) => cond(items, []);
};

export const createEitherScope = (on: ArtextConditionValue) => createConditionalScope(on, true);

export const createIfScope = (on: ArtextConditionValue) => createSoloConditionalScope(on, true);

export const createUnlessScope = (on: ArtextConditionValue) => createSoloConditionalScope(on, false);
