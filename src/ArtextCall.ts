import { Callable } from "./util";
import type { Artext } from "./ArtextTypes";

export type ArtextFunction<R> = (...items: Artext[]) => R;

export interface ArtextTemplateFunction<R> extends ArtextFunction<R> {
    (strings: TemplateStringsArray, ...items: Artext[]): R;
}

export type ArtextTemplate = [strings: TemplateStringsArray, ...items: Artext[]];

type ArtextArgs = Artext[] | ArtextTemplate;

const isTemplate = (args: ArtextArgs): args is ArtextTemplate => {
    const first = args[0];

    return Array.isArray(first) && 'raw' in first && Array.isArray(first.raw);
};

const makeArtextCall = <R>(fn: ArtextFunction<R>): ArtextTemplateFunction<R> => (...args: ArtextArgs) => {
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

export class ArtextCall<R> extends Callable<ArtextTemplateFunction<R>> {
    constructor(fn: ArtextFunction<R>) { super(makeArtextCall(fn)); }
}

export type ArtextCallable<R> = ArtextFunction<R> | ArtextCall<R>;

export const artextCall = <R>(callable: ArtextCallable<R>): ArtextCall<R> =>
    callable instanceof ArtextCall ? callable : new ArtextCall(callable);