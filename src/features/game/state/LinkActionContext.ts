import { createContext } from "react";

export const LinkActionContext = createContext<((index: number) => void) | undefined>(undefined);
