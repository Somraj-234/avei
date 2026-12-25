import type { JSX as ReactJSX } from 'react';
import * as R from 'react/jsx-runtime';
import { typeOf } from './index';
export { Fragment } from 'react/jsx-runtime';
export type { ReactJSX as JSX };
export const jsx = (type: never, props: object, key?: string) => { const e = typeOf(type, props as never); return R.jsx(e.type as never, e.props, key); };
export const jsxs = (type: never, props: object, key?: string) => { const e = typeOf(type, props as never); return R.jsxs(e.type as never, e.props, key); };
