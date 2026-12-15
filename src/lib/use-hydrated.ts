"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** False during server render and hydration, true afterwards (when browser storage is readable). */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);
