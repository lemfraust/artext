import { artextCall, ArtextCall } from "./ArtextCall";
import type { ArtextStyle } from "./ArtextStyle";
import type { Artext, ArtextConditionValue, ArtextEnvironment } from "./ArtextTypes";
import { Callable } from "./util";

const freeze = Object.freeze;

export type ArtextWriterEvent = 'enter' | 'exit';

export interface ArtextWriter<C, R> extends ArtextCall<R> {
    (...items: Artext[]): R;

    envbase(value: ArtextEnvironment): ArtextWriter<C, R>;

    create(): C;

    style(ctx: C, event: ArtextWriterEvent, data: ArtextStyle): void;

    block(ctx: C, event: ArtextWriterEvent): void;

    segment(ctx: C, event: ArtextWriterEvent): void;

    link(ctx: C, to: string, text: string): void;

    text(ctx: C, value: string): void;

    finish(ctx: C): R;
};

export abstract class ArtextWriterBase<C, R> extends Callable<ArtextCall<R>> implements ArtextWriter<C, R> {

    constructor(env: ArtextEnvironment = {}) {
        const _env = freeze({ ...env });

        super(artextCall((...items: Artext[]) => {
            const ctx = this.create();

            processArtext(ctx, items, this, _env);

            return this.finish(ctx);
        }));
    }

    abstract envbase(value: ArtextEnvironment): ArtextWriterBase<C, R>;

    abstract create(): C;

    abstract style(ctx: C, event: ArtextWriterEvent, data: ArtextStyle): void;

    abstract block(ctx: C, event: ArtextWriterEvent): void;

    abstract segment(ctx: C, event: ArtextWriterEvent): void;

    abstract link(ctx: C, to: string, text: string): void;

    abstract text(ctx: C, value: string): void;

    abstract finish(ctx: C): R;
}



const evaluateCondition = (on: ArtextConditionValue, env: ArtextEnvironment): boolean => {
    if (typeof on === 'boolean')
        return on;
    else if (typeof on === 'function')
        return on(env);
    else {
        const value = Object.hasOwn(env, on) ? env[on] : undefined;
        return typeof value === 'function' ? value(env) : value ?? false;
    }
};

const processArtext = <C, R>(
    ctx: C,
    item: Artext,
    writer: ArtextWriter<C, R>,
    env: ArtextEnvironment
): void => {
    if (typeof item === 'string')
        writer.text(ctx, item);
    else if (Array.isArray(item)) {
        for (const subitem of item)
            processArtext(ctx, subitem, writer, env);
    }
    else if (item.type === 'env') {
        const newenv = freeze(item.data.replace ? { ...item.data.env } : { ...env, ...item.data.env });

        processArtext(ctx, item.items, writer, newenv);
    }
    else if (item.type === 'condition') {
        const items = (evaluateCondition(item.data.on, env) === item.data.equals)
            ? item.items : item.otherwise;

        processArtext(ctx, items, writer, env);
    }
    else if (item.type === 'link') {
        writer.link(ctx, item.to, item.text);
    }
    else {
        writer[item.type](ctx, 'enter', item.data as any);

        processArtext(ctx, item.items, writer, env);

        writer[item.type](ctx, 'exit', item.data as any);
    }
};
