import type { Artext } from "./ArtextTypes";

export interface ArtextCall<R> {
    (...items: Artext[]): R;
    (strings: TemplateStringsArray, ...items: Artext[]): R;
}

export type ArtextTemplate = [strings: TemplateStringsArray, ...items: Artext[]];

type ArtextArgs = Artext[] | ArtextTemplate;

const isTemplate = (args: ArtextArgs): args is ArtextTemplate => {
    const first = args[0];

    return Array.isArray(first) && 'raw' in first && Array.isArray(first.raw);
};

export const artextCall = <R>(fn: (...items: Artext[]) => R): ArtextCall<R> => (...args: ArtextArgs) => {
    if (isTemplate(args)) {
        const [strings, ...values] = args;
        const items: Artext[] = [];

        for (let i = 0; i < strings.length; i++) {
            const text = strings[i];

            if (typeof text !== 'string') {
                throw new TypeError('Invalid template escape sequence');
            }

            if (text !== '') items.push(text);

            if (i < values.length) items.push(values[i]);
        }

        return fn(...items);
    }
    else {
        return fn(...args);
    }
};