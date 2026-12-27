import { freeze, hex } from "./util";

export type ArtextColorKind = 'fore' | 'back' | 'under';

export type ArtextIndexColor = { i: number; }; // number (0-255)

export type ArtextRGBColor = { r: number, g: number, b: number; }; // each number is (0-255)

export const ArtextNamedColor = freeze([
    'black', 'maroon', 'green', 'olive', 'navy', 'purple', 'teal', 'silver',
    'gray', 'red', 'lime', 'yellow', 'blue', 'fuchsia', 'aqua', 'white',
] as const);

const nameMap: Map<ArtextNamedColor, number> = new Map(ArtextNamedColor.map((n, i) => [n, i]));

export type ArtextNamedColor = typeof ArtextNamedColor[number];

export type ArtextColor = ArtextIndexColor | ArtextRGBColor;


export type ArtextColorFunction<T> = (color: number | ArtextNamedColor) => T;

export type ArtextRGBFunction<T> = {
    (r: number, g: number, b: number): T;
    (color: string): T;
    (color: ArtextRGBColor): T;
};

export type ArtextPalette<T> = { [Color in ArtextNamedColor]: T; };

export type ArtextSpectrum<T> = ArtextPalette<T> & {
    color: ArtextColorFunction<T>;
    rgb: ArtextRGBFunction<T>;
};

// Utility
const numberColor = (index: number): ArtextIndexColor => {
    hex.check(index, 2);

    return { i: index };
};

const nameColor = (name: ArtextNamedColor): ArtextIndexColor => {
    const index = nameMap.get(name);

    if (index === undefined)
        throw new Error(`'${name}' is not a valid color name.`);

    return { i: index };
};


const hexRegex = /^#([0-9A-F]{6}|[0-9A-F]{3})$/i;
const rgbRegex = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i;

const parseRGB = (text: string): ArtextRGBColor => {
    const hexMatch = hexRegex.exec(text);

    if (hexMatch) {
        const value = hexMatch[1];
        const short = value.length === 3;

        return {
            r: hex.extract(value, 0, short),
            g: hex.extract(value, 1, short),
            b: hex.extract(value, 2, short)
        };
    }

    const rgbMatch = rgbRegex.exec(text);

    if (rgbMatch) {
        const [, r, g, b] = rgbMatch;

        return { r: Number(r), g: Number(g), b: Number(b) };
    }

    throw new Error(`Invalid RGB color string: ${text}`);
};

export const rgbFunctionMaker = <T>(fn: (value: ArtextRGBColor, text: string) => T): ArtextRGBFunction<T> => {
    function rgbColor(r: number, g: number, b: number): T;
    function rgbColor(rgb: string | ArtextRGBColor): T;
    function rgbColor(r: number | string | ArtextRGBColor, g?: number, b?: number): T {
        let rgb: ArtextRGBColor;

        if (typeof r === 'number')
            rgb = { r, g: g!, b: b! };
        else if (typeof r === 'string')
            rgb = parseRGB(r);
        else
            rgb = { r: r.r, g: r.g, b: r.b };

        hex.check(rgb, 2);

        return fn(rgb, stringifyColor(rgb));
    };

    return rgbColor;
};

const stringifyColor = (c: ArtextColor): string => {
    if ('i' in c)
        return `i${hex.stringify(c.i, 1)}`;
    else
        return `#${hex.stringify(c.r, 2)}${hex.stringify(c.g, 2)}${hex.stringify(c.b, 2)}`.toUpperCase();
};


export const ArtextColor = freeze({
    stringify: stringifyColor,
    name: nameColor,
    index: numberColor,
    rgb: rgbFunctionMaker((value) => value)
});