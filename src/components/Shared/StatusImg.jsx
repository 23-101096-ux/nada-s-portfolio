import { useCallback, useEffect, useState } from "react";
import "./StatusImg.css";

/*
  A normal <img> that tells the visitor what is happening.
    - while the picture is still loading  →  "Loading…"
    - if it can't be loaded               →  "Image unavailable"
  Put it inside any box that is position:relative (the note is centred on that box).
  It takes the same props as <img>. If you need a ref to the <img>, pass it as imgRef.
*/
export default function StatusImg({ imgRef, onLoad, onError, src, alt = "", ...rest }) {
  const [state, setState] = useState("loading"); // loading | ok | error

  useEffect(() => { setState("loading"); }, [src]);

  const ref = useCallback(
    (node) => {
      if (typeof imgRef === "function") imgRef(node);
      else if (imgRef) imgRef.current = node;
      // already in the browser's cache: nothing to wait for
      if (node && node.complete) setState(node.naturalWidth ? "ok" : "error");
    },
    [imgRef, src]
  );

  return (
    <>
      <img
        {...rest}
        ref={ref}
        src={src}
        alt={alt}
        onLoad={(e) => { setState("ok"); if (onLoad) onLoad(e); }}
        onError={(e) => { setState("error"); if (onError) onError(e); }}
      />
      {state !== "ok" && (
        <span className={`imgnote${state === "error" ? " imgnote--bad" : ""}`} role="status" aria-live="polite">
          {state === "error" ? "Image unavailable" : "Loading…"}
        </span>
      )}
    </>
  );
}
