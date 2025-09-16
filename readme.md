# log2dom
Log things to the DOM like devtools.

## Usage

```sh
npm install -s log2dom
yarn add log2dom
pnpm add log2dom
```

```ts
import l2d from 'log2dom';

l2d.log();
l2d.warn();
l2d.error();
```

```html
<link rel="stylesheet" href="./node_modules/log2dom/style/var.css">
<link rel="stylesheet" href="./node_modules/log2dom/style/main.css">
```

## Build

```sh
pnpm i
pnpm compile
```

## Dev

```sh
pnpm dev
```