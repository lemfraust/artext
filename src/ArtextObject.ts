// import { styles } from "./ArtextStyle";
// import { Artext, ArtextStyle } from "./ArtextTypes";

// export type ArtextObjectFormatResult<S = string> = { value?: S, style?: ArtextStyle | null; };

// export type ArtextObjectFormatter<T, S = string> = (value: T) => ArtextObjectFormatResult<S>;

// export type ArtextObjectBracket = { value: string, level: number | null; };

// export type ArtextObjectFormatters = {
//     comma: ArtextObjectFormatter<string>;
//     colon: ArtextObjectFormatter<string>;
//     arrow: ArtextObjectFormatter<string>;
//     brace: ArtextObjectFormatter<ArtextObjectBracket>;

//     identifier: ArtextObjectFormatter<string>;
//     undefined: ArtextObjectFormatter<undefined>;
//     null: ArtextObjectFormatter<null>;
//     boolean: ArtextObjectFormatter<boolean>;
//     number: ArtextObjectFormatter<number>;
//     string: ArtextObjectFormatter<string>;
//     bigint: ArtextObjectFormatter<bigint>;
//     symbol: ArtextObjectFormatter<symbol>;

//     function: ArtextObjectFormatter<Function>;  // [Function: f]
//     class: ArtextObjectFormatter<Function>;     // [Class: c]
//     header: ArtextObjectFormatter<unknown>;  // Header (custom can override this, maps have Map(n), sets have Set(n))    

//     ref: ArtextObjectFormatter<number>;       // <Ref *1>
//     circular: ArtextObjectFormatter<number>;  // [Circular *1]
//     collapse: ArtextObjectFormatter<string>;  // [Collapse]
// };

// export type ArtextObjectPrimitive =
//     | null | undefined
//     | boolean | number | bigint
//     | string | symbol
//     | unknown[] | { [key: string | symbol | number]: unknown; };


// type Remap<T, S = never, O = never> = { [K in keyof T]: ([S] extends [never] ? T[K] : S) | O; };

// export type ArtextObjectStyles = Remap<ArtextObjectFormatters, ArtextStyle>;

// export type ArtextObjectCustomDeconstruct<T> =
//     {
//         type: 'value';
//         convert: ArtextObjectFormatter<T, ArtextObjectPrimitive>;
//     } |
//     {
//         type: 'list',
//         items: (value: T) => Iterable<unknown>;
//     } |
//     {
//         type: 'map',
//         entries: (value: T) => Iterable<[key: unknown, value: unknown]>,
//         separator: 'arrow' | 'colon';
//     };

// export type Classable<T> = { prototype: T; };

// export type ArtextObjectCustomFormatter<T> = {
//     class: Classable<T> | Classable<T>[];
//     header: ArtextObjectFormatter<T> | null,
//     value: ArtextObjectFormatter<T> | ArtextObjectCustomDeconstruct<T> | null;
//     braces: 'square' | 'curly' | 'round' | null;
// };

// export type ArtextObjectOptions = {    
//     depth?: number | null;
//     styles?: Partial<Remap<ArtextObjectStyles, never, null>> | null;
//     formats?: Partial<ArtextObjectFormatters>;
//     custom?: ArtextObjectCustomFormatter<any>[];
//     instance?: Omit<ArtextObjectCustomFormatter<any>, 'class'>;
// };

// const defaultObjectStyles: ArtextObjectStyles = {
//     comma: styles.empty,
//     colon: styles.empty,
//     arrow: styles.empty,
//     brace: styles.empty,

//     identifier: styles.empty,

//     undefined: styles.gray,
//     null: styles.white.bold,
//     boolean: styles.yellow,
//     number: styles.yellow,
//     string: styles.green,
//     bigint: styles.yellow,
//     symbol: styles.gray,

//     function: styles.teal,
//     class: styles.teal,
//     header: styles.empty,

//     ref: styles.empty,
//     circular: styles.empty,
//     collapse: styles.empty,
// };

// const defaultObjectFormats: ArtextObjectFormatters = {
//     comma: value => ({ value }),
//     colon: value => ({ value }),
//     arrow: value => ({ value }),
//     brace: value => ({ value: value.value }),

//     identifier: value => ({ value }),

//     undefined: _value => ({ value: 'undefined' }),
//     null: _value => ({ value: 'null' }),
//     boolean: value => ({ value: value.toString() }),
//     number: value => ({ value: value.toString() }),
//     string: value => ({ value: `'${value}'` }),
//     bigint: value => ({ value: `${value.toString()}n` }),
//     symbol: value => ({ value: value.toString() }),

//     function: value => ({ value: `[Function: ${value.name}]` }),
//     class: value => ({ value: `[Class: ${value.name}]` }),
//     header: value => ({ value: Object.getPrototypeOf(value)?.constructor?.name ?? '?' }),

//     ref: value => ({ value: `<Ref *${value}>` }),
//     circular: value => ({ value: `[Circular *${value}]` }),
//     collapse: value => ({ value: `[${value}]` }),
// };


// const objectFormatter: ArtextObjectCustomFormatter<Object> = ({
//     class: Object,
//     header: null,
//     value: ({ type: 'map', entries: Object.entries, separator: 'colon' }),
//     braces: 'curly'
// });

// const instanceFormatter: ArtextObjectCustomFormatter<Object> = ({
//     class: Object,
//     header: value => ({ value: value.constructor.name }),
//     value: ({ type: 'map', entries: Object.entries, separator: 'colon' }),
//     braces: 'curly'
// });


// const arrayFormatter: ArtextObjectCustomFormatter<Array<any>> = ({
//     class: Array,
//     header: null,
//     value: ({ type: 'list', items: (value) => value }),
//     braces: 'square'
// });

// const dateFormatter: ArtextObjectCustomFormatter<Date> = {
//     class: Date,
//     header: null,
//     value: value => ({ value: Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString(), style: styles.fuchsia }),
//     braces: null
// };

// const regexFormatter: ArtextObjectCustomFormatter<RegExp> = {
//     class: RegExp,
//     header: null,
//     value: value => ({ value: String(value), style: styles.red }),
//     braces: null
// };

// const setFormatter: ArtextObjectCustomFormatter<Set<unknown>> = {
//     class: Set,
//     header: value => ({ value: `Set(${value.size})` }),
//     value: ({ type: 'list', items: value => value }),
//     braces: null
// };

// const mapFormatter: ArtextObjectCustomFormatter<Map<unknown, unknown>> = {
//     class: Map,
//     header: value => ({ value: `Map(${value.size})` }),
//     value: ({ type: 'map', entries: value => value, separator: 'arrow' }),
//     braces: null
// };



// const inspectObject = (value: unknown, options?: ArtextObjectOptions): Artext => {
    
//     const depth = options?.depth === null ? Infinity : options?.depth ?? 1;

//     const objstyles = options?.styles === undefined ? defaultObjectStyles : Object.fromEntries(
//         Object.entries(defaultObjectStyles).map(([k, v]) => {
//             if (options?.styles === null)
//                 v = styles.empty;
//             else {
//                 const provided = options?.styles?.[k as keyof ArtextObjectFormatters];
//                 v = provided === null ? styles.empty : provided !== undefined ? provided : v;
//             }
//             return [k, v];
//         })
//     ) as ArtextObjectStyles;

//     const formats = options?.formats === undefined ? defaultObjectFormats : Object.fromEntries(
//         Object.entries(defaultObjectFormats).map(([k, v]) => [k, options?.formats?.[k as keyof ArtextObjectFormatters] ?? v])
//     ) as ArtextObjectFormatters;

//     const custom = new Map<object | null, ArtextObjectCustomFormatter<any>>(
//         [
//             objectFormatter, arrayFormatter, dateFormatter, regexFormatter, mapFormatter, setFormatter,
//             ...(options?.custom ?? [])
//         ].flatMap(f =>
//             (Array.isArray(f.class) ? f.class : [f.class])
//                 .flatMap(c => c === Object
//                     ? [[c.prototype, f] as const, [null, f] as const]
//                     : [[c.prototype, f] as const]
//                 )
//         )
//     );

//     const instance = options?.instance ?? instanceFormatter;

//     const literal = <K extends keyof ArtextObjectFormatters>(
//         kind: K,
//         value: Parameters<ArtextObjectFormatters[K]>[0],
//         forcedStyle?: ArtextStyle | null,
//         preresult?: ReturnType<ArtextObjectFormatters[K]>
//     ): Artext => {
//         const format = formats[kind] as ArtextObjectFormatter<typeof value>;
//         const fallback = defaultObjectFormats[kind] as ArtextObjectFormatter<typeof value>;

//         const result = preresult ?? format(value);

//         const text = result.value ?? fallback(value).value!;
//         const style = forcedStyle !== undefined
//             ? forcedStyle
//             : result.style !== undefined
//                 ? result.style
//                 : objstyles[kind];

//         return style === null ? text : style(text);
//     };

//     const refs: Map<object, number> = new Map();

//     const descend = (value: unknown, path: unknown[] = [], forcedStyle?: ArtextStyle | null): Artext => {
//         switch (typeof value) {
//             case 'undefined':
//                 return literal('undefined', value, forcedStyle);
//             case 'boolean':
//                 return literal('boolean', value, forcedStyle);
//             case 'number':
//                 return literal('number', value, forcedStyle);
//             case 'bigint':
//                 return literal('bigint', value, forcedStyle);
//             case 'string':
//                 return literal('string', value, forcedStyle);
//             case 'symbol':
//                 return literal('symbol', value, forcedStyle);
//             case 'function': {
//                 const match = /^\s*class\b/.test(Function.prototype.toString.call(value));
//                 return literal(match ? 'class' : 'function', value, forcedStyle);
//             }
//             case 'object': {
//                 if (value === null)
//                     return literal('null', value, forcedStyle);

//                 if (path.includes(value)) {
//                     let id = refs.get(value);

//                     if (id === undefined)
//                         refs.set(value, id = refs.size + 1);

//                     return literal('circular', id, forcedStyle);
//                 }
//                 else {
//                     const collapse = path.length >= depth;

//                     const nextPath = [...path, value];

//                     let content: Artext = '';

//                     const id = refs.get(value);

//                     return id === undefined ? content : [literal('ref', id, forcedStyle), ' ', content];
//                 }
//             }
//         }
//     };

//     return descend(value);
// };

