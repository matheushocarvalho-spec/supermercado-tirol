import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Star,
  MapPin,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  MessageCircle,
  MessagesSquare,
  ShoppingBasket,
  Menu,
  X,
  Store,
  Navigation,
  Heart,
  Lightbulb,
} from "lucide-react";
import "@fontsource-variable/montserrat/index.css";
import "@fontsource-variable/nunito-sans/index.css";
import "./style.css";
import { scores, forms, settings, statuses, reasons } from "./schema.mjs";
import QRCode from "qrcode";
const path = location.pathname.slice(1),
  units = ["1", "2"],
  coords = [
    [-19.9907387, -44.0350958],
    [-20.0066135, -44.0425716],
  ],
  links = ["Roeii85agHoPFCkCA", "3Byy4T2MxqLxWeGP8"];
async function api(url, body, method) {
  const form = body instanceof FormData;
  const r = await fetch("/api/" + url, {
    method: method || (body ? "POST" : "GET"),
    headers: {
      "X-Tirol": "1",
      ...(form ? {} : { "Content-Type": "application/json" }),
    },
    body: form ? body : JSON.stringify(body),
  });
  if (!r.ok)
    throw Error(
      r.status === 401 ? "Acesso inválido ou sessão expirada." : await r.text(),
    );
  return r.json();
}
let cfg = {};
const unit = (i) => cfg["Nome " + i] || "Unidade " + i;
function Logo() {
  return (
    <a className="logo" href="/">
      <svg viewBox="0 0 60 70" width="55">
        <ellipse
          cx="29"
          cy="36"
          rx="24"
          ry="32"
          transform="rotate(-21 29 36)"
          fill="#ffe100"
          stroke="#222"
          strokeWidth="3"
        />
        <path
          d="M15 11L48 15L47 24L38 23L36 64L23 66L25 22L14 21Z"
          fill="#e51b24"
        />
      </svg>
      <span>
        SUPERMERCADO<strong>TIROL</strong>
      </span>
    </a>
  );
}
function Header() {
  const [open, set] = state(false);
  return (
    <header>
      <div className="wrap row">
        <Logo />
        <nav className={open ? "open" : ""} onClick={() => set(false)}>
          {[
            ["", "Início"],
            ["#lojas", "Nossas lojas"],
            ["#departamentos", "Departamentos"],
            ["#sobre", "Sobre nós"],
            ["contato", "Fale conosco"],
          ].map(([url, s]) => (
            <a
              key={s}
              className={path === url ? "active" : ""}
              href={"/" + url}
            >
              {s}
            </a>
          ))}
        </nav>
        <a className="btn" href="/avaliar">
          <Star size={19} /> Avaliar loja
        </a>
        <button aria-label="Menu" className="menu" onClick={() => set(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
const deps = [
  ["148", "Hortifrúti", "Frutas, verduras e legumes"],
  ["160", "Açougue", "Carnes e cortes variados"],
  ["15499", "Padaria", "Pães e produtos de padaria"],
  ["157", "Mercearia", "Alimentos e itens para a casa"],
];
function Home() {
  const [slide, set] = state(0),
    [near, locate] = state("");
  function nearest() {
    const fail = () =>
      locate("Localização indisponível. Consulte os mapas abaixo.");
    if (!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        const d = coords.map(
            ([x, y]) =>
              111 * Math.hypot(x - c.latitude, (y - c.longitude) * 0.94),
          ),
          min = Math.min(...d);
        locate(
          unit(d.indexOf(min) + 1) +
            " • " +
            min.toFixed(1) +
            " km em linha reta",
        );
      },
      fail,
      { timeout: 8000 },
    );
  }
  return (
    <>
      <div
        className="hero"
        style={{
          backgroundImage:
            "linear-gradient(90deg,rgba(9,16,11,.86),rgba(12,16,10,.54) 42%,transparent 84%),url(/" +
            ["hero", "15499", "157"][slide] +
            ".webp)",
        }}
      >
        <div className="wrap">
          <div key={slide} className="fade">
            <div className="eyebrow">
              <MapPin size={18} /> BELO HORIZONTE, MG
            </div>
            <h1>
              {
                [
                  <>
                    Pertinho de você,
                    <br />
                    presente no seu
                    <br />
                    <em>dia a dia!</em>
                  </>,
                  <>
                    Do nosso forno
                    <br />
                    para a <em>sua mesa.</em>
                  </>,
                  <>
                    Sua opinião faz
                    <br />
                    <em>a diferença!</em>
                  </>,
                ][slide]
              }
            </h1>
            <a
              className="btn yellow"
              href={["#lojas", "#departamentos", "/avaliar"][slide]}
            >
              <MapPin size={21} />
              {
                ["Conheça nossas lojas", "Ver departamentos", "Avaliar loja"][
                  slide
                ]
              }{" "}
              <ArrowRight size={20} />
            </a>
          </div>
          <div className="dots">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                aria-label={"Banner " + (i + 1)}
                className={slide === i ? "on" : ""}
                onClick={() => set(i)}
              />
            ))}
          </div>
          <div className="arrows">
            {[ChevronLeft, ChevronRight].map((Icon, i) => (
              <button
                key={i}
                aria-label={i ? "Próximo" : "Anterior"}
                onClick={() => set((slide + 2 + i * 2) % 3)}
              >
                <Icon />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="wrap quick">
        {[
          [
            Star,
            "Avalie sua experiência",
            "Conte como foi sua compra",
            "avaliar",
          ],
          [
            ShoppingBasket,
            "Sugira um produto",
            "Sentiu falta de algo?",
            "sugerir",
          ],
          [
            MessagesSquare,
            "Fale conosco",
            "Estamos aqui para ouvir você",
            "contato",
          ],
        ].map(([Icon, title, sub, url]) => (
          <a href={"/" + url} key={title}>
            <i>
              <Icon size={29} />
            </i>
            <div>
              <b>{title}</b>
              <small>{sub}</small>
            </div>
            <ChevronRight size={20} />
          </a>
        ))}
      </div>
      {cfg.Campanha && (
        <section className="wrap">
          <h2>Ofertas e campanhas</h2>
          <p>{cfg.Campanha}</p>
        </section>
      )}
      <section id="departamentos" className="wrap">
        <h2>Nossos departamentos</h2>
        <div className="grid deps">
          {deps.map(([src, name, sub]) => (
            <article key={name}>
              <img src={"/" + src + ".webp"} alt={name} />
              <div>
                <b>{name}</b>
                <small>{sub}</small>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap" id="lojas">
        <h2>Nossas lojas</h2>
        <button className="btn" onClick={nearest}>
          <Navigation size={18} />
          Encontrar a mais próxima
        </button>{" "}
        {near}
        <div className="grid stores">
          {units.map((i, j) => (
            <article key={i}>
              {cfg["Foto " + i] && <img src={cfg["Foto " + i]} alt={unit(i)} />}
              <iframe
                title={unit(i)}
                loading="lazy"
                src={
                  "https://maps.google.com/maps?q=" +
                  coords[j] +
                  "&z=16&output=embed"
                }
              />
              <div>
                <h3>{unit(i)}</h3>
                {cfg["Endereço " + i] || "Belo Horizonte, MG"}
                <p>{cfg["Horário " + i] || "Horário a confirmar"}</p>
                <p>{cfg["Telefone " + i]}</p>
                <a className="btn" href={"https://maps.app.goo.gl/" + links[j]}>
                  Como chegar
                </a>{" "}
                <a className="btn pale" href={"/avaliar?unidade=" + i}>
                  Avaliar loja
                </a>
                <Whats i={i} />
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="sobre" className="wrap">
        <h2>
          Nosso compromisso é oferecer uma boa experiência em cada compra.
        </h2>
        <p>
          Somos o Supermercado Tirol, um mercado de bairro com duas lojas em
          Belo Horizonte. Da escolha das frutas ao atendimento no caixa,
          queremos saber o que faz diferença nas suas compras.
        </p>
        <a href="/avaliar" className="btn">
          Avaliar minha experiência
        </a>
      </section>
    </>
  );
}
function Whats({ i }) {
  const n = cfg["WhatsApp " + i] || cfg["WhatsApp geral"];
  return (
    n && (
      <a className="btn green" href={"https://wa.me/" + n}>
        WhatsApp {i && unit(i)}
      </a>
    )
  );
}
function Float() {
  const [show, set] = state(false);
  return (
    <>
      {show && (
        <article className="pop">
          <b>Atendimento pelo WhatsApp</b>
          {settings.some((k) => k.startsWith("WhatsApp") && cfg[k]) ? (
            <>
              <Whats />
              {units.map(
                (i) => cfg["WhatsApp " + i] && <Whats key={i} i={i} />,
              )}
            </>
          ) : (
            <>
              <p>
                WhatsApp ainda indisponível. Você pode enviar uma mensagem pelo
                site.
              </p>
              <a href="/contato" className="btn">
                Fale conosco
              </a>
            </>
          )}
        </article>
      )}
      <button
        aria-label="WhatsApp"
        className="float"
        onClick={() => set(!show)}
      >
        {show ? (
          <X />
        ) : (
          <svg width="34" viewBox="0 0 32 32" fill="white">
            <path
              fill="none"
              stroke="white"
              strokeWidth="2.3"
              d="M4 28l2-7a12.5 12.5 0 1 1 5 5Z"
            />
            <path d="M10 9q2-1 3 2l1 2-2 2q2 4 6 5l2-2 4 2q0 5-6 3Q8 19 9 11Z" />
          </svg>
        )}
      </button>
    </>
  );
}
function Footer() {
  return (
    <footer>
      <div className="wrap">
        <Logo />
        <p>Belo Horizonte, MG</p>
        {units.map((i) => (
          <p key={i}>
            <a href="/#lojas">
              {unit(i)} · {cfg["Endereço " + i] || "Ver localização"}{" "}
              {cfg["Telefone " + i]}
            </a>
          </p>
        ))}
        <div className="flex">
          {[
            ["contato", "Fale conosco"],
            ["faq", "Perguntas frequentes"],
            ["vagas", "Trabalhe conosco"],
            ["admin", "Administração"],
          ].map(([url, name]) => (
            <a key={url} href={"/" + url}>
              {name}
            </a>
          ))}
          {["Instagram", "Facebook"].map(
            (k) =>
              cfg[k] && (
                <a key={k} href={cfg[k]}>
                  {k}
                </a>
              ),
          )}
        </div>
      </div>
    </footer>
  );
}
function Stars({ name, required }) {
  const [v, set] = state(0);
  return (
    <div className="stars" role="group" aria-label={name}>
      {[1, 2, 3, 4, 5].map((i) => (
        <label key={i}>
          <input
            type="radio"
            required={required}
            aria-label={i + " de 5"}
            value={i}
            name={name}
            onChange={() => set(i)}
          />
          <Star
            size={30}
            fill={v >= i ? "#ffbf00" : "white"}
            color={v >= i ? "#ffbf00" : "#92969e"}
          />
        </label>
      ))}
      {v > 0 && !required && (
        <button
          type="button"
          aria-label="Limpar"
          onClick={(e) => {
            e.currentTarget.form.elements.namedItem(name).value = String(v);
            e.currentTarget.parentNode.querySelector(":checked").checked =
              false;
            set(0);
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}
function Field({ name, type }) {
  const list = Array.isArray(type),
    required = list || !type.endsWith("?"),
    t = list ? "list" : type.replace("?", ""),
    props = { name: t==="file"?"file":name, required, id: name };
  return (
    <div className="field">
      <label htmlFor={name}>
        {name}
        {!required && t !== "stars" ? " (opcional)" : ""}
        {required ? " *" : ""}
      </label>
      {list ? (
        <select {...props}>
          <option value="">Selecione</option>
          {type.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      ) : t === "stars" ? (
        <Stars name={name} required={required} />
      ) : t === "area" ? (
        <textarea {...props} maxLength={2000} />
      ) : (
        <input
          {...props}
          type={t}
          maxLength={200}
          placeholder={t === "tel" ? "DDD + número" : undefined}
          accept={
            t === "file"
              ? path === "vagas"
                ? ".pdf"
                : "image/jpeg,image/webp,image/png"
              : undefined
          }
        />
      )}
    </div>
  );
}
function Customer() {
  const [done, set] = state(false),
    [error, fail] = state(""),
    [busy, wait] = state(false);
  const [title, msg, fields] = forms[path];
  async function submit(e) {
    e.preventDefault();
    wait(true);
    try {
      await api("send", new FormData(e.target));
      set(true);
      window.scrollTo(0, 0);
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <main>
      {done ? (
        <>
          <h2>{msg}</h2>
          <a className="btn" href="/">
            Voltar ao início
          </a>
        </>
      ) : (
        <>
          <h2>{title}</h2>
          {path === "vagas" && !cfg["Vagas abertas"] ? (
            <p>No momento não estamos recebendo currículos.</p>
          ) : (
            <form onSubmit={submit}>
              <input type="hidden" name="kind" value={path} />
              <input hidden name="website" />
              <p>
                * Campos obrigatórios{" "}
                {path === "avaliar" && "· Avalie os setores que visitou."}
              </p>
              <label>
                {path === "avaliar" ? "Qual unidade você visitou?" : "Unidade"}{" "}
                *
                <select
                  required
                  name="unit"
                  defaultValue={
                    new URLSearchParams(location.search).get("unidade") || ""
                  }
                >
                  <option value="">Selecione a loja</option>
                  {units.map((i) => (
                    <option value={i} key={i}>
                      {unit(i)}
                    </option>
                  ))}
                </select>
              </label>
              {Object.entries(fields).map(([name, type]) => (
                <Field key={name} {...{ name, type }} />
              ))}
              {["contato", "vagas"].includes(path) && (
                <small>
                  Até 4 MB · {path === "vagas" ? "PDF" : "JPG, PNG ou WebP"}
                </small>
              )}
              <p>
                O Supermercado Tirol usará os dados para{" "}
                {
                  {
                    avaliar:
                      "analisar sua experiência e retornar apenas com autorização",
                    vagas: "avaliar sua candidatura",
                    contato: "atender sua solicitação",
                    sugerir: "avaliar a inclusão do produto",
                  }[path]
                }
                . A equipe autorizada poderá consultar seu envio. Para acessar,
                corrigir, excluir dados ou retirar o consentimento, procure a
                administração da sua loja. Evite enviar dados sensíveis.
              </p>
              <label>
                <input required type="checkbox" name="consent" /> Concordo com o
                uso dos dados para essa finalidade. *
              </label>
              <p role="alert">{error}</p>
              <button className="btn" disabled={busy}>
                {busy
                  ? "Enviando…"
                  : "Enviar " +
                    {
                      avaliar: "avaliação",
                      contato: "solicitação",
                      sugerir: "sugestão",
                      vagas: "currículo",
                    }[path]}
              </button>{" "}
              {path === "contato" && <Whats />}
            </form>
          )}
        </>
      )}
    </main>
  );
}
function FAQ() {
  return (
    <main>
      <h2>Perguntas frequentes</h2>
      {[
        [
          "Onde ficam as lojas?",
          "Consulte os mapas e as rotas das duas unidades.",
          "#lojas",
        ],
        [
          "Como avalio uma compra?",
          "Escolha sua loja e dê uma nota de uma a cinco estrelas.",
          "avaliar",
        ],
        [
          "Posso sugerir um produto?",
          "Sim. Informe o produto e em qual unidade gostaria de encontrá-lo.",
          "sugerir",
        ],
        [
          "Como envio um currículo?",
          "Quando a seleção estiver aberta, envie seu currículo em PDF.",
          "vagas",
        ],
        [
          "Como falar com a equipe?",
          "Use o formulário para tirar dúvidas, reclamar ou elogiar.",
          "contato",
        ],
      ].map(([q, a, url]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
          <a className="btn" href={"/" + url}>
            Acessar
          </a>
        </details>
      ))}
    </main>
  );
}
const types = {
  avaliar: "Avaliação",
  sugerir: "Produto",
  vagas: "Currículo",
  contato: "Contato",
};
const day = (x) =>
  new Date(x.date).toLocaleDateString("sv-SE", {
    timeZone: "America/Sao_Paulo",
  });
const count = (rows, fn) => {
  const m = new Map();
  for (const r of rows) {
    const k = fn(r).trim().toLocaleLowerCase("pt-BR");
    m.set(k, (m.get(k) || 0) + 1);
  }
  return [...m].sort((a, b) => b[1] - a[1]);
};
const avg = (rs, k = scores[0]) => {
  const vs = rs.map((r) => Number(r.data[k])).filter(Boolean);
  return vs.length ? +(vs.reduce((a, b) => a + b) / vs.length).toFixed(2) : 0;
};
function Chart({ title, values, max }) {
  return (
    <article className="box">
      <b>{title}</b>
      {values.length ? (
        values.map(([k, v], i) => (
          <div key={i}>
            {k} · {v}
            <progress
              value={v}
              max={max || Math.max(1, ...values.map((x) => x[1]))}
            />
          </div>
        ))
      ) : (
        <p>Sem registros</p>
      )}
    </article>
  );
}
function Stats({ rows }) {
  const a = rows.filter((r) => r.kind === "avaliar"),
    p = rows.filter((r) => r.kind === "sugerir"),
    c = rows.filter((r) => r.data.Motivo === "Reclamação"),
    e = rows.filter((r) => r.data.Motivo === "Elogio");
  return (
    <div className="grid stats">
      <Chart
        title={"Avaliações por loja · " + a.length}
        values={units.map((i) => [
          unit(i),
          a.filter((x) => x.unit === i).length,
        ])}
      />
      <Chart
        title={"Média geral · " + (avg(a) || "—")}
        max={5}
        values={units.map((i) => [unit(i), avg(a.filter((x) => x.unit === i))])}
      />
      <Chart
        title="Avaliações por mês"
        values={count(a, (x) => day(x).slice(0, 7))
          .sort()
          .map(([m, n]) => [
            m + " · média " + avg(a.filter((x) => day(x).startsWith(m))),
            n,
          ])}
      />
      <Chart
        title="Notas por categoria"
        max={5}
        values={scores.slice(1).map((k) => [k, avg(a, k)])}
      />
      <Chart
        title="Atendimento"
        values={[
          ["Reclamações", c.length],
          ["Elogios", e.length],
        ]}
      />
      <Chart
        title={"Produtos mais solicitados · " + p.length}
        values={count(p, (x) => x.data.Produto)}
      />
      <Chart
        title="Problemas por assunto"
        values={count(
          rows.filter((x) => x.data.Motivo?.match(/Problema|Reclamação/)),
          (x) => x.data.Assunto,
        )}
      />
    </div>
  );
}
function Config() {
  const [qr, set] = state([]);
  useEffect(() => {
    Promise.all(
      ["", ...units].map(async (i) => [
        i,
        await QRCode.toDataURL(
          location.origin + "/avaliar" + (i ? "?unidade=" + i : ""),
          { width: 620 },
        ),
      ]),
    ).then(set);
  }, []);
  return (
    <>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await api("config", Object.fromEntries(new FormData(e.target)));
            location.reload();
          } catch (e) {
            alert(e.message);
          }
        }}
      >
        <h3>Configuração pública</h3>
        <p>
          WhatsApp com 55 e DDD, somente números. Use links HTTPS para fotos e
          redes sociais.
        </p>
        {settings.map((k) => (
          <label key={k}>
            {k}
            <input
              name={k}
              maxLength={500}
              type={
                k === "Vagas abertas"
                  ? "checkbox"
                  : /Foto|Instagram|Facebook/.test(k)
                    ? "url"
                    : "text"
              }
              defaultChecked={!!cfg[k]}
              defaultValue={k === "Vagas abertas" ? "on" : cfg[k] || ""}
            />
          </label>
        ))}
        <button className="btn">Salvar alterações</button>
      </form>
      <div className="print">
        <h2>Avalie o Supermercado Tirol</h2>
        <p>{location.origin} · Imprima somente no domínio definitivo.</p>
        {qr.map(([i, url]) => (
          <div key={i}>
            <b>{i ? unit(i) : "Todas as lojas"}</b>
            <a download={"tirol" + i + ".png"} href={url}>
              <img width="175" src={url} />
            </a>
          </div>
        ))}
        <button className="btn" onClick={() => window.print()}>
          Imprimir QR Codes
        </button>
      </div>
    </>
  );
}
function Admin() {
  const [rows, set] = state(null),
    [page, go] = state("Painel"),
    [f, filter] = state({}),
    [id, select] = state(),
    [err, error] = state("");
  async function load() {
    try {
      set(await api("list"));
    } catch {
      set(null);
    }
  }
  useEffect(() => {
    load();
  }, []);
  if (!rows)
    return (
      <main>
        <h2>Área administrativa</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api("login", Object.fromEntries(new FormData(e.target)));
              await load();
            } catch (e) {
              error(e.message);
            }
          }}
        >
          <label>
            Usuário
            <input required name="login" />
          </label>
          <label>
            Senha
            <input required name="password" type="password" />
          </label>
          <p>{err}</p>
          <button className="btn">Entrar</button>
        </form>
      </main>
    );
  const list = rows.filter(
    (x) =>
      (page !== "Produtos" || x.kind === "sugerir") &&
      (!f.Loja || x.unit === f.Loja) &&
      (!f.Tipo || [types[x.kind], x.data.Motivo].includes(f.Tipo)) &&
      (!f.Nota || x.data[scores[0]] === f.Nota) &&
      (!f.Status || x.status === f.Status) &&
      (!f.De || day(x) >= f.De) &&
      (!f.Até || day(x) <= f.Até),
  );
  const item = rows.find((x) => x.id === id);
  return (
    <section className="wrap admin">
      <h2>Gestão Tirol</h2>
      <div className="flex">
        {["Painel", "Produtos", "Configurações e QR"].map((k) => (
          <button
            className={"btn " + (page === k ? "" : "pale")}
            key={k}
            onClick={() => {
              go(k);
              filter({});
              select(null);
            }}
          >
            {k}
          </button>
        ))}
        <button
          className="btn"
          onClick={async () => {
            await api("logout", {});
            location.reload();
          }}
        >
          Sair
        </button>
      </div>
      {page.startsWith("Config") ? (
        <Config />
      ) : (
        <>
          <div className="flex filters">
            {Object.entries({
              Loja: units,
              De: null,
              Até: null,
              Nota: [1, 2, 3, 4, 5],
              Tipo: [...Object.values(types), ...reasons],
              Status: [...statuses(), ...statuses("sugerir")],
            }).map(([k, vs]) => {
              const props = {
                value: f[k] || "",
                onChange: (e) => filter({ ...f, [k]: e.target.value }),
              };
              return (
                <label key={k}>
                  {k}
                  {vs ? (
                    <select {...props}>
                      <option value="">Todos</option>
                      {vs.map((v) => (
                        <option key={v} value={v}>
                          {k === "Loja" ? unit(v) : v}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input type="date" {...props} />
                  )}
                </label>
              );
            })}
          </div>
          {page === "Painel" ? (
            <Stats rows={list} />
          ) : (
            <Chart
              title="Produtos mais solicitados"
              values={count(list, (x) => x.data.Produto)}
            />
          )}
          <h3>Registros ({list.length})</h3>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Data",
                    "Loja",
                    "Tipo",
                    "Nota",
                    "Atendimento",
                    "Comentário / produto",
                    "Nome",
                    "Status",
                    "",
                  ].map((t) => (
                    <th key={t}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map((x) => (
                  <tr key={x.id}>
                    {[
                      day(x),
                      unit(x.unit),
                      x.data.Motivo || types[x.kind],
                      x.data[scores[0]],
                      x.data[scores[1]],
                      x.data.Produto ||
                        x.data.Descrição ||
                        x.data["O que podemos melhorar?"] ||
                        x.data["O que mais gostou na loja?"] ||
                        x.data.Cargo,
                      x.data.Nome,
                      x.status,
                    ].map((v, i) => (
                      <td key={i}>{v || "—"}</td>
                    ))}
                    <td>
                      <button className="btn" onClick={() => select(x.id)}>
                        Abrir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {item && (
            <dialog
              ref={(el) => {
                if (el && !el.open) el.showModal();
              }}
              onCancel={() => select(null)}
            >
              <button onClick={() => select(null)}>Fechar ×</button>
              <h3>
                {unit(item.unit)} · {day(item)}
              </h3>
              {Object.entries(item.data).map(([k, v]) => (
                <p key={k}>
                  <b>{k}</b> {v}
                </p>
              ))}
              {item.attachment && (
                <a className="btn" href={"/api/file/" + id}>
                  Baixar anexo
                </a>
              )}
              <h3>Histórico</h3>
              {item.history.map((h, i) => (
                <p key={i}>
                  {new Date(h.date).toLocaleString("pt-BR")} · {h.status} ·{" "}
                  {h.note}
                </p>
              ))}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await api(
                      "edit/" + id,
                      Object.fromEntries(new FormData(e.target)),
                    );
                    select(null);
                    load();
                  } catch (e) {
                    alert(e.message);
                  }
                }}
              >
                <select name="status" defaultValue={item.status}>
                  {statuses(item.kind).map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <label>
                  Observação interna
                  <textarea name="note" maxLength={2000} />
                </label>
                <button className="btn">Salvar</button>{" "}
                <button
                  type="button"
                  onClick={async () => {
                    if (
                      confirm("Excluir definitivamente o registro e seu anexo?")
                    ) {
                      await api("item/" + id, null, "DELETE");
                      select(null);
                      load();
                    }
                  }}
                >
                  Excluir
                </button>
              </form>
            </dialog>
          )}
        </>
      )}
    </section>
  );
}
api("config").then((c) => {
  cfg = c;
  createRoot(document.getElementById("root")).render(
    <>
      <Header />
      {path === "admin" ? (
        <Admin />
      ) : Object.hasOwn(forms, path) ? (
        <Customer />
      ) : path === "faq" ? (
        <FAQ />
      ) : (
        <Home />
      )}
      <Footer />
      {path !== "admin" && <Float />}
    </>,
  );
  if (location.hash)
    requestAnimationFrame(() =>
      document.getElementById(location.hash.slice(1))?.scrollIntoView(),
    );
});
