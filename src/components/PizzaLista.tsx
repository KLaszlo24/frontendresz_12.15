import { useEffect, useState, type SubmitEvent } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

export function PizzaLista() {
  type PizzaType = "kolbász" | "gomba" | "szalámi" | "sonka";

  interface Pizza {
    id: number;
    name: string;
    ar: number;
    vegan: boolean;
    feltet: PizzaType;
    meret: number;
    ertekeles: number;
  }

  const api = "http://localhost:3000/pizzak";

  const [pizzak, setPizzak] = useState<Pizza[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [name, setname] = useState("");
  const [ar, setAr] = useState(0);
  const [vegan, setVegan] = useState(true);
  const [feltet, setFeltet] = useState<PizzaType>("kolbász");
  const [meret, setMeret] = useState(0);
  const [ertekeles, setErtekeles] = useState(0);

  const [Formerror, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [editId, setEditId] = useState<number | null>(null);

  useEffect(() => {
    const adatLekeres = async () => {
      try {
        const response = await fetch(api);

        if (!response.ok) {
          throw new Error("Hiba a lekérésnél");
        }

        const data: Pizza[] = await response.json();
        setPizzak(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Nem ismert hiba");
      } finally {
        setLoading(false);
      }
    };

    adatLekeres();
  }, []);

  function szerkesztes(pizza: Pizza) {
    setEditId(pizza.id);
    setname(pizza.name);
    setAr(pizza.ar);
    setVegan(pizza.vegan);
    setFeltet(pizza.feltet);
    setMeret(pizza.meret);
    setErtekeles(pizza.ertekeles);

    setFormError("");
    setFormSuccess("");
  }

  async function adatModositas(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    setFormError("");
    setFormSuccess("");

    if (!name.trim()) {
      setFormError("A pizza neve kötelező!");
      return;
    }

    if (editId === null) return;

    const modosítottPizza = {
      name: name,
      ar: Number(ar),
      vegan: vegan,
      feltet: feltet,
      meret: Number(meret),
      ertekeles: Number(ertekeles),
    };

    try {
      const response = await fetch(`${api}/${editId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(modosítottPizza),
      });

      if (!response.ok) {
        throw new Error("Hiba a pizza módosításakor");
      }

      const updatedPizza: Pizza = await response.json();

      setPizzak((elozo) =>
        elozo.map((pizza) => (pizza.id === editId ? updatedPizza : pizza)),
      );

      setEditId(null);
      setname("");
      setAr(0);
      setVegan(true);
      setFeltet("kolbász");
      setMeret(0);
      setErtekeles(0);

      setFormSuccess("Sikeres módosítás!");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Nem ismert hiba");
    }
  }

  async function arModositas(pizza: Pizza, osszeg: number) {
    const modosítottPizza = {
      ar: pizza.ar + osszeg,
    };

    if (modosítottPizza.ar < 0) {
      setError("Az ár nem lehet negatív!");
      return;
    }

    try {
      const response = await fetch(`${api}/${pizza.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(modosítottPizza),
      });

      if (!response.ok) {
        throw new Error("Hiba az ár módosításakor");
      }

      const updatedPizza: Pizza = await response.json();

      setPizzak((elozo) =>
        elozo.map((p) => (p.id === pizza.id ? updatedPizza : p)),
      );

      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nem ismert hiba");
    }
  }

  async function veganModositas(pizza: Pizza) {
    try {
      const response = await fetch(`${api}/${pizza.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ vegan: !pizza.vegan }),
      });

      if (!response.ok) {
        throw new Error("Hiba a vegán érték módosításakor");
      }

      const updatedPizza: Pizza = await response.json();

      setPizzak((elozo) =>
        elozo.map((p) => (p.id === pizza.id ? updatedPizza : p)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nem ismert hiba");
    }
  }

  if (loading) {
    return <p>Adatok betöltése folyamatban van...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="container mt-4">
      <h2>Pizza lista</h2>

      {pizzak.length === 0 ? (
        <p>Nincsen adat</p>
      ) : (
        <div className="row">
          {pizzak.map((pizza) => (
            <div key={pizza.id} className="col-md-4 mb-3">
              <div className="card">
                <div className="card-body">
                  <h4 className="card-title">{pizza.name}</h4>
                  <p className="card-text">Ára: {pizza.ar} Ft</p>
                  <p className="card-text">
                    Vegán-e: {pizza.vegan ? "igen" : "nem"}
                  </p>
                  <p className="card-text">Feltét: {pizza.feltet}</p>
                  <p className="card-text">Mérete: {pizza.meret}</p>
                  <p className="card-text">Értékelése: {pizza.ertekeles}</p>
                  <button
                    type="button"
                    className="btn btn-success m-1"
                    onClick={() => arModositas(pizza, 1000)}
                  >
                    Ár hozzáadás (+1000 Ft)
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger m-1"
                    onClick={() => arModositas(pizza, -1000)}
                  >
                    Ár csökkentés (-1000 Ft)
                  </button>

                  <button
                    type="button"
                    className="btn btn-info m-1"
                    onClick={() => veganModositas(pizza)}
                  >
                    Vegán módosítás
                  </button>

                  <button
                    type="button"
                    className="btn btn-warning m-1"
                    onClick={() => szerkesztes(pizza)}
                  >
                    Szerkesztés
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <hr />

      {editId !== null && (
        <div className="card mt-4">
          <div className="card-body">
            <h3>Pizza módosítása</h3>
            <form onSubmit={adatModositas}>
              <div className="mb-3">
                <label className="form-label">Pizza neve</label>
                <input
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setname(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Ár</label>
                <input
                  type="number"
                  className="form-control"
                  value={ar}
                  onChange={(e) => setAr(Number(e.target.value))}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Vegán</label>
                <select
                  className="form-select"
                  value={vegan ? "true" : "false"}
                  onChange={(e) => setVegan(e.target.value === "true")}
                >
                  <option value="true">Igen</option>
                  <option value="false">Nem</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Feltét</label>
                <select
                  className="form-select"
                  value={feltet}
                  onChange={(e) => setFeltet(e.target.value as PizzaType)}
                >
                  <option value="kolbász">Kolbász</option>
                  <option value="gomba">Gomba</option>
                  <option value="szalámi">Szalámi</option>
                  <option value="sonka">Sonka</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Méret</label>
                <input
                  type="number"
                  className="form-control"
                  value={meret}
                  onChange={(e) => setMeret(Number(e.target.value))}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Értékelés</label>

                <input
                  type="number"
                  className="form-control"
                  value={ertekeles}
                  onChange={(e) => setErtekeles(Number(e.target.value))}
                />
              </div>
              {Formerror && <p className="text-danger">{Formerror}</p>}

              {formSuccess && <p className="text-success">{formSuccess}</p>}

              <button type="submit" className="btn btn-primary m-1">
                Pizza módosítása
              </button>

              <button
                type="button"
                className="btn btn-secondary m-1"
                onClick={() => {
                  setEditId(null);
                  setname("");
                  setAr(0);
                  setVegan(true);
                  setFeltet("kolbász");
                  setMeret(0);
                  setErtekeles(0);
                  setFormError("");
                }}
              >
                Mégse
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
