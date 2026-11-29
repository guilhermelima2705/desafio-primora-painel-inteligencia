import { createContext, useContext } from 'react';
export const GestaoSessao = createContext(null);
export function useGestaoSessao() { return useContext(GestaoSessao); }

