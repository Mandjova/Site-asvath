import { useSyncExternalStore } from "react";
let path = "/"; const subs = new Set<()=>void>();
export const setPath = (p: string) => { path = p; history.pushState({}, "", p); subs.forEach(f => f()); };
export const usePathname = () => useSyncExternalStore((f)=>{subs.add(f);return()=>subs.delete(f)}, ()=>path, ()=>path);
const router = { push: (h: string) => setTimeout(()=>setPath(h.split("#")[0]), 60) };
export const useRouter = () => router;
