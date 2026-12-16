import React from "react";
export default function dynamic(loader: any) {
  return function D(props: any) {
    const [C, setC] = React.useState<any>(null);
    React.useEffect(() => { let on = true; loader().then((m: any) => on && setC(() => m.default)); return () => { on = false; }; }, []);
    return C ? <C {...props} /> : null;
  };
}
