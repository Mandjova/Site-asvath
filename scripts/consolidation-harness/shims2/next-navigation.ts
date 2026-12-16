export const usePathname = () => (window as any).__PATH__ ?? "/";
export const useRouter = () => ({ push() {}, replace() {}, prefetch() {} });
