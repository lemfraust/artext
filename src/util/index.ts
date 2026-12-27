export const freeze = <T>(value: T): T => Object.isFrozen(value) ? value : Object.freeze(value);

type CallableFunction = (...args: any[]) => unknown;

export const Callable = class {
    constructor(fn: CallableFunction) {
        return Object.setPrototypeOf(fn, new.target.prototype);
    }
} as {
    new <F extends CallableFunction>(fn: F): F & Function;
};

Object.setPrototypeOf(Callable.prototype, Function.prototype);
Object.setPrototypeOf(Callable, Function);

const hexDigit = (x: number, digits: number) => x.toString(16).padStart(digits, '0');

const hexExtract = (value: string, at: number, short: boolean) => {
    const start = short ? at : at * 2;

    const end = start + (short ? 1 : 2);

    const piece = value.slice(start, end);

    return parseInt(short ? piece + piece : piece, 16);
};

const hexCheck = (values: number | Record<string, number>, digits: number): void => {
    if (typeof values === 'number')
        values = { value: values };

    const max = 16 ** digits - 1;
    const errors: string[] = [];

    for (const [name, value] of Object.entries(values)) {
        if (!Number.isInteger(value) || value < 0 || value > max)
            errors.push(`${name} must be between 0 and ${max}, got ${value}`);
    }

    if (errors.length)
        throw new RangeError(`Invalid color values: ${errors.join('; ')}`);
};


export const hex = freeze({
    stringify: hexDigit,
    extract: hexExtract,
    check: hexCheck
});
