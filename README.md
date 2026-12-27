# Nested Index Set
Remove CSS z-index magic numbers with nested index sets.

## Installation

```sh
npm install @chrislloyd/nested-index-set --registry=https://npm.pkg.github.com
```

Reference:
* [NPM](https://docs.npmjs.com)
* [GitHub Packages](https://docs.github.com/packages)

## Usage

`NestedIndexSet` is a better model for CSS `z-index`. Instead of just having a large list of magic numbers, `NestedIndexSet` lets you capture relationships between your elements. Nested index sets are easy to change without breaking unrelated parts of your site - you can guarantee that the menu always shows above a modal, even if the modal changes.

A basic example is figuring out a `z-index` for a Modal. Using a fixed number (i.e. `999`) doesn't capture the intent that it should sit _above_ other elements on the page. For example:

```tsx
import NestedIndexSet from '@chrislloyd/nested-index-set';

// The min/max values are the (approximate) values of CSS' integer types.
const page = NestedIndexSet.fromRange(-2147483648, 2147483647); // index=0

export const z = page.above(); // index=536870912
export function Modal() {
    return <div style={{ zIndex: z.index }} />;
}
```

If the `Modal` is changed to be below a `Menu`, we'd simply update that reference:

```tsx
const menu = page.above();
export const z = menu.below();
```

All indexes that depend on `z` are guaranteed to still work as intended.

Two components can both be `page.above()` without knowing about each other. Each call gets its own part of the range, so they (and anything made from them) never share an index:

```tsx
// Header.tsx
export const z = page.above(); // index=536870912

// Toast.tsx
export const z = page.above(); // index=1252698794
```

Which of those two is on top is up to whichever file loads first. If it matters, say so by making one from the other (`header.above()`). If you render on a server, set `z-index` in one place or load files in the same order in both, otherwise the numbers can differ.

From the full CSS range there's room for about 15 layers nested in one direction, and thousands above any one layer.

### Integration

`NestedIndexSet` can be used in brown-field sites where you may already have fixed `z-index` and want to incrementally capture the relationship between them. For example:

```tsx
// previously:
// --menu-z-index: 100;
// --modal-z-index: 200;
const menu = new NestedIndexSet(50, 100, 150); // index=100
const modal = new NestedIndexSet(150, 200, 250); // index=200
```

Give each one a range that doesn't overlap the others, with space around the index for new layers. You can then incrementally update your site to use a more expressive setup like in the previous example.

### Static vs. Dynamic

There's nothing about NestedIndexSet that _requires_ static usage (i.e. values computed in module scope rather than at runtime) however that is its primary usage. By specifying indexes in module scope, it makes the indexes more portable to more environments (server rendering, codegen etc.). It's more akin to traditional CSS.

## Background

NestedIndexSets are inspired by Nested Sets from relational databases. By capturing the bounds of an index, it lets us specify `z-index` values as a tree rather than global magic variables.

```
               below                             above

| ----------------------------- page ----------------------------- |
                                  | ---- menu ---- | -- toast -- |
                                  | modal |
```

There are other ways of capturing these relationships but they either:

* Don't guarantee uniqueness (i.e. two elements can occupy the same index)
* Aren't available statically

Reference:
* [Minimum and maximum value of z-index](https://stackoverflow.com/questions/491052/minimum-and-maximum-value-of-z-index)
* [Nested sets model](https://en.wikipedia.org/wiki/Nested_set_model)
* [Managing zIndex in React](https://medium.com/@AsTexKG/managing-zindex-in-react-248f96eb1970) (an example of a dynamic z-index manager)

## Development

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://github.com/codespaces/new?hide_repo_select=true&ref=main&repo=584865046)

## Contributing

I ([@chrislloyd](mailto:chris@chrislloyd.net)) have minimal time to dedicate to open source contributors. This package is provided "as is" and is primarily intended for my own benefit. PRs are welcome, however.

Reference:
* [Development Containers](https://containers.dev)
* [GitHub Codespaces](https://docs.github.com/codespaces)
* [GitHub Pull Requests](https://docs.github.com/pull-requests)
