"use client";

// A stage of products floating at different depths. Tap one and it comes forward with its story and its tricks.
// The watch, can and sneakers are drawn in lib/fx/goods.js. Malik's bottles are pictures until one is picked up;
// then his own site draws it live in a frame laid over the picture.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { translateTree } from "@/lib/zebraish/i18n";
import { INK, PAPER } from "./ui";

export const MALIK = "https://malikaroma.vercel.app";

type Goods = {
  (): void;
  act: { watch: () => void; can: () => void; sneaker: () => void; jump: () => void; flip: () => void };
  pour: () => void;
  lace: () => void;
  pick: (id: string | null) => void;
};
type Id = "oud" | "can" | "watch" | "tall" | "sneaker" | "small";
type Product = { id: Id; name: string; by: string; story: string; hint: string; glow: string; good?: true; bottle?: number; keys?: [string, (g: Goods) => void, boolean?][] };

const ITEMS: Product[] = [
  { id: "oud", bottle: 0, name: "Oud oil", by: "For Malik’s Aroma, London", story: "The cap is modelled from the real one, pattern by pattern. Turn it upside down and watch the oil find its level.", hint: "Drag to turn it", glow: "#c98a2b" },
  { id: "can", good: true, name: "Zebra water", by: "Designed by Zebraish", story: "One can, four flavours. Pop the tab, or spin it to see the next one.", hint: "Drag to turn it, tap to open it", glow: "#ffd43a", keys: [["Pop it open", (g) => g.act.can(), true], ["New flavour", (g) => g.pour()]] },
  { id: "watch", good: true, name: "The night watch", by: "Designed by Zebraish", story: "It’s set to your time, right now. Turn the lights off and the hands glow.", hint: "Drag to turn it, tap for the lights", glow: "#7dffc4", keys: [["Lights off", (g) => g.act.watch(), true]] },
  { id: "tall", bottle: 1, name: "Tall spray", by: "For Malik’s Aroma, London", story: "Thick glass, a ringed black cap and a real spray tube inside. Tip it and the perfume moves.", hint: "Drag to turn it", glow: "#b98a4a" },
  { id: "sneaker", good: true, name: "Zebra crossing", by: "Designed by Zebraish", story: "Built like a real shoe: sole, insole, upper, tongue, laces, toe and heel. Pull it apart, recolour it, make it jump.", hint: "Drag to turn it, tap to take it apart", glow: "#ff5a1f", keys: [["Take it apart", (g) => g.act.sneaker(), true], ["New colour", (g) => g.lace()], ["Jump", (g) => g.act.jump()], ["Kickflip", (g) => g.act.flip()]] },
  { id: "small", bottle: 2, name: "Small spray", by: "For Malik’s Aroma, London", story: "The pocket one. Same glass, same print, and every side of it is there to look at.", hint: "Drag to turn it", glow: "#b98a4a" },
];

export function BottlesSection() {
  const { lang } = useLanguage();
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const goods = useRef<Goods | null>(null);
  const [near, setNear] = useState(false);
  const [state, setState] = useState<"wait" | "ready" | "failed">("wait");
  const [cur, setCur] = useState<Id | null>(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const [on, setOn] = useState<Record<string, boolean>>({});
  const [frameReady, setFrameReady] = useState(false);
  const [live, setLive] = useState<number | null>(null);
  const item = ITEMS.find((p) => p.id === cur);
  const bottle = item?.bottle;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "700px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    let gone = false;
    import("@/lib/fx/goods.js")
      .then((m) => {
        if (gone || !stage.current) return;
        goods.current = m.mountGoods(stage.current, {
          ready: () => setState("ready"),
          failed: () => setState("failed"),
          says: (id: string, now: boolean) => setOn((o) => ({ ...o, [id]: now })),
          picked: (id: Id | null, spot: { x: number; y: number } | null) => {
            setLive(null);
            setCur(id);
            if (spot) setAt(spot);
          },
        }) as unknown as Goods;
      })
      .catch(() => setState("failed"));
    return () => {
      gone = true;
      goods.current?.();
      goods.current = null;
    };
  }, [near]);

  const tell = useCallback((m: object) => frame.current?.contentWindow?.postMessage(m, MALIK), []);
  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (e.origin !== MALIK || e.source !== frame.current?.contentWindow) return;
      if (e.data?.malik === "ready") setFrameReady(true);
      if (e.data?.malik === "live") setLive(e.data.i);
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, []);
  useEffect(() => {
    if (!frameReady) return;
    if (bottle === undefined) tell({ malik: "rest" });
    else {
      const wait = setTimeout(() => tell({ malik: "show", i: bottle }), 450); // once it has nearly come forward
      return () => clearTimeout(wait);
    }
  }, [bottle, frameReady, tell]);

  const mat = { "--mb": PAPER, "--mf": INK } as CSSProperties;

  return translateTree(
    <section id="bottles" className="float" aria-label="Products to pick up" style={{ background: INK, color: PAPER }}>
      <div className="fstage" ref={stage} data-state={state} style={{ "--glow": item?.glow ?? "#3a3a42", "--x": `${at.x}px`, "--y": `${at.y}px` } as CSSProperties}>
        <h2 className="hd">
          Pick <br />
          one up.
        </h2>
        {ITEMS.map((p) => (
          <div key={p.id} className="fit" data-it={p.id} data-good={p.good ? "1" : undefined} data-live={p.bottle !== undefined && live === p.bottle ? "1" : undefined} role="button" tabIndex={0} aria-label={p.name} aria-expanded={cur === p.id}>
            <img src={p.good ? `/zb/goods/${p.id}.webp` : `/zb/goods/b-${p.id}.webp`} alt="" draggable={false} />
            {p.good ? <canvas aria-hidden="true" /> : null}
          </div>
        ))}
        {near ? (
          <iframe ref={frame} className="flive" data-on={live !== null && live === bottle} src={`${MALIK}/play/bottles?solo=1`} title="The bottle in live 3D. Drag to turn it." tabIndex={live !== null && live === bottle ? 0 : -1} />
        ) : null}
        <div className="finfo" data-info="1" data-open={!!item} aria-live="polite">
          {item ? (
            <div key={item.id}>
              <p className="fby">{item.by}</p>
              <h3>{item.name}</h3>
              <p>{item.story}</p>
              <div className="fkeys">
                {item.keys?.map(([label, run, toggles]) => (
                  <button key={label} className="mat" data-b3="1" type="button" aria-pressed={toggles ? !!on[item.id] : undefined} disabled={state !== "ready"} style={mat} onClick={() => goods.current && run(goods.current)}>
                    {label}
                  </button>
                ))}
                {item.bottle !== undefined ? (
                  <a className="mat" data-b3="1" href="/work/maliks-aroma" style={mat}>
                    See the project
                  </a>
                ) : null}
              </div>
              <p className="fhint">{item.hint}</p>
              <button className="fback" type="button" onClick={() => goods.current?.pick(null)}>
                Put it back
              </button>
            </div>
          ) : null}
        </div>
        <p className="ftip" data-off={!!item}>
          Tap anything
        </p>
      </div>
    </section>,
    lang,
  );
}
