"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import { saveDraftOrder } from "@/actions/shop";
import { getCartSnapshot, getServerCartSnapshot, subscribeToCart, updateCart } from "@/lib/cart-store";
import { calculateTotals, formatPrice, lineKey } from "@/lib/storefront-format";
import { getOptimizedImageUrl } from "@/lib/storefront-images";
import { getProductColorSwatch } from "@/lib/product-options";
import type { CartLine } from "@/lib/storefront-types";

type StoreContextValue = {
  cart: CartLine[];
  addToCart: (line: CartLine) => void;
  openCart: () => void;
  notify: (text: string) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);
const checkoutDraftKey = "ge_checkout_draft";
const checkoutDraftChangeEvent = "checkout-draft-change";

function subscribeToCheckoutDraft(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(checkoutDraftChangeEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(checkoutDraftChangeEvent, callback);
  };
}

function getCheckoutDraftSnapshot() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(checkoutDraftKey);
  } catch (error) {
    console.error("Could not restore the checkout draft reference.", error);
    return null;
  }
}

function getServerCheckoutDraftSnapshot() {
  return null;
}

function getCheckoutDraftReadySnapshot() {
  return typeof window !== "undefined";
}

function getServerCheckoutDraftReadySnapshot() {
  return false;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider");
  return context;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const cart = useSyncExternalStore(subscribeToCart, getCartSnapshot, getServerCartSnapshot);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [receipt, setReceipt] = useState("");
  const draftId = useSyncExternalStore(
    subscribeToCheckoutDraft,
    getCheckoutDraftSnapshot,
    getServerCheckoutDraftSnapshot
  );
  const draftIdReady = useSyncExternalStore(
    subscribeToCheckoutDraft,
    getCheckoutDraftReadySnapshot,
    getServerCheckoutDraftReadySnapshot
  );
  const updateDraftId = useCallback((nextDraftId: string | null) => {
    try {
      if (nextDraftId) window.localStorage.setItem(checkoutDraftKey, nextDraftId);
      else window.localStorage.removeItem(checkoutDraftKey);
    } catch (error) {
      console.error("Could not persist the checkout draft reference.", error);
    }
    window.dispatchEvent(new Event(checkoutDraftChangeEvent));
  }, []);

  const addToCart = useCallback((newLine: CartLine) => {
    updateCart((current) => {
      const key = lineKey(newLine);
      const existing = current.find((line) => lineKey(line) === key);
      if (existing) {
        return current.map((line) => lineKey(line) === key
          ? { ...line, quantity: Math.min(9, line.quantity + newLine.quantity) }
          : line);
      }
      return [...current, newLine];
    });
    setMessage(`${newLine.name} ajouté au panier`);
  }, []);

  const notify = useCallback((text: string) => {
    setMessage(text);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [message]);

  const value = useMemo(() => ({
    cart,
    addToCart,
    notify,
    openCart: () => {
      setCheckoutOpen(false);
      setReceipt("");
      setDrawerOpen(true);
    },
  }), [addToCart, cart, notify]);

  return (
    <StoreContext.Provider value={value}>
      {children}
      {(drawerOpen || checkoutOpen) && (
        <>
          <button className="overlay open" aria-label="Fermer le panier" onClick={() => { setDrawerOpen(false); setCheckoutOpen(false); }} />
          {drawerOpen && (
            <CartDrawer
              cart={cart}
              onClose={() => setDrawerOpen(false)}
              onCheckout={() => { setDrawerOpen(false); setCheckoutOpen(true); }}
              onQuantity={(line, delta) => updateCart((current) => current.map((item) =>
                lineKey(item) === lineKey(line)
                  ? { ...item, quantity: Math.max(1, Math.min(9, item.quantity + delta)) }
                  : item))}
              onRemove={(line) => updateCart((current) => current.filter((item) => lineKey(item) !== lineKey(line)))}
            />
          )}
          {checkoutOpen && (
            <Checkout
              cart={cart}
              receipt={receipt}
              draftId={draftId}
              draftIdReady={draftIdReady}
              onDraftSaved={updateDraftId}
              onClose={() => setCheckoutOpen(false)}
              onSubmitted={(orderNumber) => {
                setReceipt(orderNumber);
                updateDraftId(null);
                updateCart(() => []);
                notify("Commande confirmée. Merci !");
              }}
            />
          )}
        </>
      )}
      {message && <div className="toast show" role="status"><span style={{ color: "var(--gold)" }}>◆</span> {message}</div>}
    </StoreContext.Provider>
  );
}

function CartDrawer({
  cart,
  onClose,
  onCheckout,
  onQuantity,
  onRemove,
}: {
  cart: CartLine[];
  onClose: () => void;
  onCheckout: () => void;
  onQuantity: (line: CartLine, delta: number) => void;
  onRemove: (line: CartLine) => void;
}) {
  const totals = calculateTotals(cart);
  return (
    <aside className="drawer open" aria-label="Panier">
      <div className="drawer-head">
        <h3>Votre panier</h3>
        <button className="icon-btn" onClick={onClose} aria-label="Fermer"><CloseIcon /></button>
      </div>
      {cart.length > 0 && (
        <div className="free-bar">
          <div>{totals.subtotal >= 20000 ? "Livraison offerte débloquée ✓" : <>Plus que <b>{formatPrice(20000 - totals.subtotal)}</b> pour la livraison offerte</>}</div>
          <div className="free-track"><span style={{ width: `${Math.min(100, totals.subtotal / 20000 * 100)}%` }} /></div>
        </div>
      )}
      <div className="drawer-body">
        {cart.length === 0 ? (
          <div className="empty"><p>Votre panier est vide.</p></div>
        ) : cart.map((line) => (
            <div className="ci" key={lineKey(line)}>
                <Image
                  src={getOptimizedImageUrl(line.imageUrl || "/assets/seed-images/logo.png", 180)}
                  alt={line.name}
                  width={76}
                  height={76}
                  sizes="76px"
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <h4>{line.name}</h4>
                  <small>{line.color && <><span className="sw dot-round" style={{ background: getProductColorSwatch(line.color) }} /> {line.color} · </>}{line.size}</small>
                <div className="qty">
                  <button onClick={() => onQuantity(line, -1)} aria-label="Diminuer">−</button>
                  <span>{line.quantity}</span>
                  <button onClick={() => onQuantity(line, 1)} aria-label="Augmenter">+</button>
                </div>
              </div>
              <div className="cart-line-actions">
                <b>{formatPrice(line.price * line.quantity)}</b>
                <button className="rm" onClick={() => onRemove(line)}>Retirer</button>
              </div>
            </div>
        ))}
      </div>
      {cart.length > 0 && (
        <div className="drawer-foot">
          <div className="row-sum"><span>Sous-total</span><span>{formatPrice(totals.subtotal)}</span></div>
          <div className="row-sum"><span>Livraison</span><span>{totals.fee ? formatPrice(totals.fee) : "Gratuit"}</span></div>
          <div className="row-sum total"><span>Total</span><span>{formatPrice(totals.total)}</span></div>
          <button className="btn" onClick={onCheckout}><span>Commander</span><ArrowIcon /></button>
        </div>
      )}
    </aside>
  );
}

function Checkout({
  cart,
  receipt,
  draftId,
  draftIdReady,
  onDraftSaved,
  onClose,
  onSubmitted,
}: {
  cart: CartLine[];
  receipt: string;
  draftId: string | null;
  draftIdReady: boolean;
  onDraftSaved: (draftId: string) => void;
  onClose: () => void;
  onSubmitted: (orderNumber: string) => void;
}) {
  const [delivery, setDelivery] = useState<"home" | "shop">("home");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [draftFeedback, setDraftFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const draftIdRef = useRef(draftId);
  const draftSaveQueue = useRef<Promise<void>>(Promise.resolve());
  const lastSavedSnapshot = useRef<string | null>(null);
  const pendingSaves = useRef(new Map<string, Promise<void>>());
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submittingRef = useRef(false);
  const totals = calculateTotals(cart, delivery);
  const phoneIsValid = /^(0|\+213|00213)[5-7]\d{8}$/.test(phone.trim().replace(/[\s.-]/g, ""));

  useEffect(() => {
    draftIdRef.current = draftId;
  }, [draftId]);

  const persistDraft = useCallback((force = false) => {
    if (
      !draftIdReady ||
      receipt ||
      !phoneIsValid ||
      cart.length === 0 ||
      (submittingRef.current && !force)
    ) {
      return draftSaveQueue.current;
    }

    const snapshot = {
      name: customerName.trim() || "À compléter",
      phone: phone.trim(),
      wilaya,
      address,
      deliveryType: delivery,
      total: totals.total,
      cartItems: cart.map((line) => ({
        productId: line.id,
        name: line.name,
        quantity: line.quantity,
        price: line.price,
        size: line.size,
        color: line.color,
      })),
    };
    const snapshotKey = JSON.stringify(snapshot);
    const existingSave = pendingSaves.current.get(snapshotKey);
    if (!force && snapshotKey === lastSavedSnapshot.current) return Promise.resolve();
    if (!force && existingSave) return draftSaveQueue.current;

    const saveRequest = draftSaveQueue.current.then(async () => {
      if (snapshotKey === lastSavedSnapshot.current) return;
      const requestedDraftId = draftIdRef.current ?? window.crypto.randomUUID();
      draftIdRef.current = requestedDraftId;
      onDraftSaved(requestedDraftId);
      const result = await saveDraftOrder({
        ...snapshot,
        draftId: requestedDraftId,
      });
      draftIdRef.current = result.draftId;
      onDraftSaved(result.draftId);
      lastSavedSnapshot.current = snapshotKey;
      setDraftFeedback("Brouillon enregistré automatiquement.");
    });
    const queuedSave = saveRequest.catch((cause: unknown) => {
      console.error("Could not save the checkout draft.", cause);
      setDraftFeedback("Le brouillon n’a pas pu être enregistré.");
    });
    draftSaveQueue.current = queuedSave;
    pendingSaves.current.set(snapshotKey, saveRequest);
    void saveRequest.then(
      () => {
        if (pendingSaves.current.get(snapshotKey) === saveRequest) pendingSaves.current.delete(snapshotKey);
      },
      () => {
        if (pendingSaves.current.get(snapshotKey) === saveRequest) pendingSaves.current.delete(snapshotKey);
      }
    );

    return force ? saveRequest : queuedSave;
  }, [address, cart, customerName, delivery, draftIdReady, onDraftSaved, phone, phoneIsValid, receipt, totals.total, wilaya]);

  useEffect(() => {
      if (!draftIdReady || !phoneIsValid || receipt || !cart.length || submitting) return;
    draftTimer.current = setTimeout(() => {
      void persistDraft();
    }, 1000);
    return () => {
      if (draftTimer.current) clearTimeout(draftTimer.current);
    };
  }, [draftIdReady, phoneIsValid, receipt, cart.length, submitting, persistDraft]);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || !draftIdReady) return;
    const form = new FormData(event.currentTarget);
    const customer = {
      name: String(form.get("name") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      wilaya: String(form.get("wilaya") ?? ""),
      address: String(form.get("address") ?? "").trim(),
      delivery,
    };
    if (customer.name.length < 3 || !/^(0|\+213|00213)[5-7]\d{8}$/.test(customer.phone.replace(/[\s.-]/g, "")) || !customer.wilaya || (delivery === "home" && customer.address.length < 4)) {
      setError("Vérifiez les informations saisies avant de confirmer.");
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError("");
    if (draftTimer.current) clearTimeout(draftTimer.current);
    let orderSubmitted = false;
    try {
      await persistDraft(true);
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...customer,
          draftId: draftIdRef.current,
          items: cart.map((line) => ({ id: line.id, size: line.size, color: line.color, quantity: line.quantity })),
        }),
      });
      const result: { orderNumber?: string; error?: string } = await response.json();
      if (!response.ok || !result.orderNumber) throw new Error(result.error ?? "Impossible d’envoyer la commande.");
      draftIdRef.current = null;
      orderSubmitted = true;
      onSubmitted(result.orderNumber);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible d’envoyer la commande.");
    } finally {
      if (!orderSubmitted) {
        submittingRef.current = false;
        setSubmitting(false);
      }
    }
  }

  function closeCheckout() {
    void persistDraft();
    onClose();
  }

  if (receipt) {
    return (
      <div className="success open" role="dialog" aria-modal="true">
        <div className="success-box">
          <div className="ok-kicker">Commande reçue</div>
          <h2 className="ok-title">Merci pour votre <b>commande.</b></h2>
          <p className="ok-sub">Nous vous appellerons très bientôt pour organiser la remise.</p>
          <div className="ticket"><div className="ticket-row"><span>N° de commande</span><b>{receipt}</b></div></div>
          <button className="btn btn-white" onClick={onClose}>Continuer mes achats <ArrowIcon /></button>
        </div>
      </div>
    );
  }

  return (
    <section className="modal open" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
      <button className="icon-btn close-x" onClick={closeCheckout} aria-label="Fermer"><CloseIcon /></button>
      <form className="modal-form" onSubmit={submitOrder}>
        <h3 id="checkout-title">Finaliser la commande</h3>
        <label className="field"><span>Nom complet</span><input name="name" autoComplete="name" value={customerName} onChange={(event) => setCustomerName(event.target.value)} required minLength={3} /><small className="err">Veuillez saisir votre nom.</small></label>
        <label className="field"><span>Téléphone</span><input name="phone" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="05 55 12 34 56" value={phone} onChange={(event) => setPhone(event.target.value)} required /><small className="err">Numéro invalide.</small></label>
        {draftFeedback && <p className="note" role="status">{draftFeedback}</p>}
        <label className="field"><span>Wilaya</span>
          <select name="wilaya" value={wilaya} onChange={(event) => setWilaya(event.target.value)} required>
            <option value="" disabled>— Choisir —</option>
            {["Bordj Bou Arreridj", "Sétif", "M'Sila", "Alger", "Constantine", "Béjaïa", "Batna", "Oran", "Jijel", "Boumerdès", "Tizi Ouzou", "Annaba", "Blida", "Biskra", "Skikda", "Mila", "Tlemcen", "Autre"].map((wilaya) => <option key={wilaya}>{wilaya}</option>)}
          </select>
        </label>
        <div className="radio-row">
          <label className="radio"><span className="l"><input type="radio" name="delivery" checked={delivery === "home"} onChange={() => setDelivery("home")} />Livraison à domicile</span><b>{totals.fee ? formatPrice(totals.fee) : "Gratuit"}</b></label>
          <label className="radio"><span className="l"><input type="radio" name="delivery" checked={delivery === "shop"} onChange={() => setDelivery("shop")} />Retrait en boutique</span><b>Gratuit</b></label>
        </div>
        {delivery === "home" && <label className="field"><span>Adresse</span><input name="address" autoComplete="street-address" value={address} onChange={(event) => setAddress(event.target.value)} required minLength={4} /></label>}
        <div className="payment-method"><span>Mode de paiement</span><strong>{delivery === "home" ? "Paiement à la livraison (COD)" : "Paiement au retrait en boutique"}</strong></div>
        <div className="note">Aucun paiement en ligne requis.</div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={!cart.length || submitting || !draftIdReady}><span>{submitting ? "Envoi en cours…" : "Confirmer la commande"}</span><ArrowIcon /></button>
      </form>
      <div className="modal-sum">
        <h3>Récapitulatif</h3>
        {cart.map((line) => <div className="sum-item" key={lineKey(line)}><Image src={getOptimizedImageUrl(line.imageUrl || "/assets/seed-images/logo.png", 120)} alt="" width={46} height={46} sizes="46px" loading="lazy" decoding="async" /><div><b>{line.name}</b><br /><span>× {line.quantity} · {line.size}{line.color ? ` · ${line.color}` : ""}</span></div><b>{formatPrice(line.price * line.quantity)}</b></div>)}
        <div className="row-sum"><span>Sous-total</span><span>{formatPrice(totals.subtotal)}</span></div>
        <div className="row-sum"><span>Livraison</span><span>{totals.fee ? formatPrice(totals.fee) : "Gratuit"}</span></div>
        <div className="row-sum total"><span>Total</span><span>{formatPrice(totals.total)}</span></div>
      </div>
    </section>
  );
}

function ArrowIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>;
}

function CloseIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>;
}
