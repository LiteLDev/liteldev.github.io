// Virtual dependencies (lip.toml(5), "Keys"): a key of an entry's `deps` that
// starts with `@` names no package. The only one is `@modpack`, whose value is
// "*": the entry is a modpack's, which lip installs by setting up the game and
// the loader it names, and which the Category filter of Resources filter tells apart.

/** The virtual dependency that makes a package a modpack, and its only value. */
export const MODPACK_KEY = "@modpack";
export const MODPACK_RANGE = "*";

/** A key of `deps` that starts with `@`: a virtual dependency, which names no package. */
export const isVirtualDependency = (key: string): boolean => key.startsWith("@");
