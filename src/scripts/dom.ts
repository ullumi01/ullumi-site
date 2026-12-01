export const get = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
export const input = (id: string) => get<HTMLInputElement>(id);
export const value = (id: string) => Number(input(id).value);
