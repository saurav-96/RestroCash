"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type {
  CartEntry,
  City,
  CompareEntry,
  MenuItem,
  Room,
  WishlistEntry,
  WishlistItemType,
} from "@/lib/types";
import { createClient } from "@/lib/supabase/client";

interface ToastMessage {
  id: string;
  text: string;
  tone: "success" | "info" | "error";
}

interface MarketplaceContextValue {
  city: string;
  setCity: (name: string) => void;
  cities: City[];
  isLocationOpen: boolean;
  setIsLocationOpen: (open: boolean) => void;
  cart: CartEntry[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (entry: Omit<CartEntry, "key" | "quantity">, qty?: number) => void;
  updateCartQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: (businessId?: number) => void;
  wishlist: WishlistEntry[];
  isWishlisted: (itemType: WishlistItemType, itemId: number) => boolean;
  toggleWishlist: (entry: WishlistEntry) => void;
  compareList: CompareEntry[];
  isCompared: (itemType: CompareEntry["itemType"], itemId: number) => boolean;
  toggleCompare: (entry: CompareEntry) => void;
  clearCompare: () => void;
  variantItem: MenuItem | null;
  openVariantModal: (item: MenuItem) => void;
  closeVariantModal: () => void;
  bookingRoom: Room | null;
  openBookingModal: (room: Room) => void;
  closeBookingModal: () => void;
  toast: (text: string, tone?: "success" | "info" | "error") => void;
  userEmail: string | null;
  userName: string | null;
  signOut: () => Promise<void>;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

const DEFAULT_CITIES: City[] = [
  { id: 1, name: "Butwal", slug: "butwal", latitude: 27.7006, longitude: 83.4483, is_default: true },
  { id: 2, name: "Kathmandu", slug: "kathmandu", latitude: 27.7172, longitude: 85.324, is_default: false },
  { id: 3, name: "Pokhara", slug: "pokhara", latitude: 28.2096, longitude: 83.9856, is_default: false },
  { id: 4, name: "Chitwan", slug: "chitwan", latitude: 27.5291, longitude: 84.3542, is_default: false },
  { id: 5, name: "Bhairahawa", slug: "bhairahawa", latitude: 27.5065, longitude: 83.4377, is_default: false },
];

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [city, setCityState] = useState("Butwal");
  const [cities, setCities] = useState<City[]>(DEFAULT_CITIES);
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [wishlist, setWishlist] = useState<WishlistEntry[]>([]);
  const [compareList, setCompareList] = useState<CompareEntry[]>([]);
  const [variantItem, setVariantItem] = useState<MenuItem | null>(null);
  const [bookingRoom, setBookingRoom] = useState<Room | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const toast = useCallback((text: string, tone: "success" | "info" | "error" = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Load persisted client state + cities + auth user
  useEffect(() => {
    try {
      const savedCity = localStorage.getItem("rc_city");
      if (savedCity) setCityState(savedCity);
      const savedCart = localStorage.getItem("rc_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWishlist = localStorage.getItem("rc_wishlist");
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);

    fetch("/api/marketplace/cities")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.data && Array.isArray(json.data) && json.data.length > 0) {
          setCities(json.data);
        }
      })
      .catch(() => {});

    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserId(data.user.id);
        setUserEmail(data.user.email ?? null);
        setUserName(
          (data.user.user_metadata?.full_name as string | undefined) ||
            data.user.email?.split("@")[0] ||
            "Guest"
        );
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUserId(session.user.id);
        setUserEmail(session.user.email ?? null);
        setUserName(
          (session.user.user_metadata?.full_name as string | undefined) ||
            session.user.email?.split("@")[0] ||
            "Guest"
        );
      } else {
        setUserId(null);
        setUserEmail(null);
        setUserName(null);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("rc_city", city);
    } catch {}
  }, [city, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("rc_cart", JSON.stringify(cart));
    } catch {}
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("rc_wishlist", JSON.stringify(wishlist));
    } catch {}
  }, [wishlist, hydrated]);

  const setCity = useCallback(
    (name: string) => {
      setCityState(name);
      setIsLocationOpen(false);
      toast(`Location set to ${name}`, "info");
    },
    [toast]
  );

  const addToCart = useCallback(
    (entry: Omit<CartEntry, "key" | "quantity">, qty = 1) => {
      const key = `${entry.menuItemId}:${entry.variantLabel || "default"}`;
      setCart((prev) => {
        const existing = prev.find((c) => c.key === key);
        if (existing) {
          return prev.map((c) =>
            c.key === key ? { ...c, quantity: c.quantity + qty } : c
          );
        }
        return [...prev, { ...entry, key, quantity: qty }];
      });
      toast(`Added ${entry.name}${entry.variantLabel ? ` (${entry.variantLabel})` : ""} to cart`);
    },
    [toast]
  );

  const updateCartQty = useCallback((key: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((c) => c.key !== key)
        : prev.map((c) => (c.key === key ? { ...c, quantity: qty } : c))
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((c) => c.key !== key));
  }, []);

  const clearCart = useCallback((businessId?: number) => {
    setCart((prev) =>
      businessId ? prev.filter((c) => c.businessId !== businessId) : []
    );
  }, []);

  const isWishlisted = useCallback(
    (itemType: WishlistItemType, itemId: number) =>
      wishlist.some((w) => w.itemType === itemType && w.itemId === itemId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    (entry: WishlistEntry) => {
      const exists = wishlist.some(
        (w) => w.itemType === entry.itemType && w.itemId === entry.itemId
      );
      if (exists) {
        setWishlist((prev) =>
          prev.filter(
            (w) => !(w.itemType === entry.itemType && w.itemId === entry.itemId)
          )
        );
        toast(`Removed ${entry.title} from wishlist`, "info");
        if (userId) {
          const supabase = createClient();
          supabase
            .from("wishlists")
            .delete()
            .eq("user_id", userId)
            .eq("item_type", entry.itemType)
            .eq("item_id", entry.itemId)
            .then(() => {});
        }
      } else {
        setWishlist((prev) => [entry, ...prev]);
        toast(`Saved ${entry.title} to wishlist`);
        if (userId) {
          const supabase = createClient();
          supabase
            .from("wishlists")
            .upsert({
              user_id: userId,
              item_type: entry.itemType,
              item_id: entry.itemId,
            })
            .then(() => {});
        }
      }
    },
    [wishlist, toast, userId]
  );

  const isCompared = useCallback(
    (itemType: CompareEntry["itemType"], itemId: number) =>
      compareList.some((c) => c.itemType === itemType && c.itemId === itemId),
    [compareList]
  );

  const toggleCompare = useCallback(
    (entry: CompareEntry) => {
      setCompareList((prev) => {
        const exists = prev.some((c) => c.key === entry.key);
        if (exists) {
          toast(`Removed ${entry.title} from compare`, "info");
          return prev.filter((c) => c.key !== entry.key);
        }
        if (prev.length >= 4) {
          toast("You can compare up to 4 items at once", "info");
          return prev;
        }
        toast(`Added ${entry.title} to compare`, "info");
        return [...prev, entry];
      });
    },
    [toast]
  );

  const clearCompare = useCallback(() => setCompareList([]), []);

  const signOut = useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast("Signed out", "info");
  }, [toast]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <MarketplaceContext.Provider
      value={{
        city,
        setCity,
        cities,
        isLocationOpen,
        setIsLocationOpen,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlist,
        isWishlisted,
        toggleWishlist,
        compareList,
        isCompared,
        toggleCompare,
        clearCompare,
        variantItem,
        openVariantModal: setVariantItem,
        closeVariantModal: () => setVariantItem(null),
        bookingRoom,
        openBookingModal: setBookingRoom,
        closeBookingModal: () => setBookingRoom(null),
        toast,
        userEmail,
        userName,
        signOut,
      }}
    >
      {children}
      {/* Toast stack */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none no-print">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2.5 rounded-full shadow-lg text-sm font-medium border backdrop-blur-md transition-all ${
              t.tone === "error"
                ? "bg-[#E11D48] text-white border-[#be123c]"
                : t.tone === "info"
                ? "bg-[#1F171A] text-white border-[#3a2d31]"
                : "bg-[#4A1525] text-white border-[#6b2138]"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error("useMarketplace must be used within MarketplaceProvider");
  return ctx;
}
