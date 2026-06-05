import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../supabase";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

export interface Product {
  id: string;
  name: string;
  name_ar: string;
  description: string;
  description_ar: string;
  price: number;
  original_price: number | null;
  discount_percent: number;
  rating: number;
  rating_count: number;
  category: string;
  category_ar: string;
  image_url: string;
  images: string[];
  colors: string[];
  sizes: string[];
  stock: number;
  is_featured: boolean;
  is_best_seller: boolean;
  is_flash_sale: boolean;
}

export interface CartItem {
  id?: string; // Supabase cart row id
  product_id: string;
  product?: Product;
  quantity: number;
  color: string;
  size: string;
}

export interface WishlistItem {
  id?: string; // Supabase wishlist row id
  product_id: string;
  product?: Product;
}

export interface Review {
  id: string;
  user_id: string;
  full_name: string;
  product_id: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface StoreContextType {
  products: Product[];
  loading: boolean;
  cart: CartItem[];
  wishlist: WishlistItem[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  fetchProducts: () => Promise<void>;
  addToCart: (
    productId: string,
    quantity: number,
    color: string,
    size: string,
  ) => Promise<void>;
  removeFromCart: (
    productId: string,
    color: string,
    size: string,
  ) => Promise<void>;
  updateCartQuantity: (
    productId: string,
    quantity: number,
    color: string,
    size: string,
  ) => Promise<void>;
  clearCart: () => Promise<void>;
  addToWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  checkout: (
    details: {
      fullName: string;
      email: string;
      phone: string;
      address: string;
      city: string;
      apartment?: string;
    },
    paymentMethod: string,
  ) => Promise<any>;
  fetchReviews: (productId: string) => Promise<Review[]>;
  addReview: (
    productId: string,
    rating: number,
    comment: string,
  ) => Promise<void>;
  submitContactMessage: (
    name: string,
    email: string,
    phone: string,
    message: string,
  ) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // 1. Fetch products from database
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (err: any) {
      console.error("Error fetching products:", err.message);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // 2. Load and Sync Cart / Wishlist
  useEffect(() => {
    const loadAndSyncData = async () => {
      if (user) {
        // Authenticated user: Load from Supabase and sync local storage items
        try {
          // --- WISHLIST SYNC ---
          const { data: dbWishlist, error: wError } = await supabase
            .from("wishlist")
            .select("*")
            .eq("user_id", user.id);

          if (wError) throw wError;

          const localWish = JSON.parse(
            localStorage.getItem("wishlist") || "[]",
          );
          if (localWish.length > 0) {
            // Push local wishlist items to database if they don't already exist
            for (const item of localWish) {
              const exists = dbWishlist?.some(
                (w) => w.product_id === item.product_id,
              );
              if (!exists) {
                await supabase
                  .from("wishlist")
                  .insert({ user_id: user.id, product_id: item.product_id });
              }
            }
            localStorage.removeItem("wishlist");
            // Fetch updated wishlist
            const { data: updatedWishlist } = await supabase
              .from("wishlist")
              .select("*")
              .eq("user_id", user.id);
            setWishlist(updatedWishlist || []);
          } else {
            setWishlist(dbWishlist || []);
          }

          // --- CART SYNC ---
          const { data: dbCart, error: cError } = await supabase
            .from("cart")
            .select("*")
            .eq("user_id", user.id);

          if (cError) throw cError;

          const localCart = JSON.parse(localStorage.getItem("cart") || "[]");
          if (localCart.length > 0) {
            // Push local cart items to database
            for (const item of localCart) {
              const existingItem = dbCart?.find(
                (c) =>
                  c.product_id === item.product_id &&
                  c.color === item.color &&
                  c.size === item.size,
              );
              if (existingItem) {
                // Update quantity in DB
                await supabase
                  .from("cart")
                  .update({ quantity: existingItem.quantity + item.quantity })
                  .eq("id", existingItem.id);
              } else {
                // Insert new item in DB
                await supabase.from("cart").insert({
                  user_id: user.id,
                  product_id: item.product_id,
                  quantity: item.quantity,
                  color: item.color,
                  size: item.size,
                });
              }
            }
            localStorage.removeItem("cart");
            // Fetch updated cart
            const { data: updatedCart } = await supabase
              .from("cart")
              .select("*")
              .eq("user_id", user.id);
            setCart(updatedCart || []);
          } else {
            setCart(dbCart || []);
          }
        } catch (err: any) {
          console.error(
            "Error syncing cart/wishlist with Supabase:",
            err.message,
          );
        }
      } else {
        // Guest user: Load from local storage
        const localCart = JSON.parse(localStorage.getItem("cart") || "[]");
        const localWishlist = JSON.parse(
          localStorage.getItem("wishlist") || "[]",
        );
        setCart(localCart);
        setWishlist(localWishlist);
      }
    };

    loadAndSyncData();
  }, [user]);

  // Helper to resolve product references
  const enrichCart = (items: CartItem[]): CartItem[] => {
    return items
      .map((item) => ({
        ...item,
        product: products.find((p) => p.id === item.product_id),
      }))
      .filter((item) => item.product !== undefined); // only show valid products
  };

  const enrichWishlist = (items: WishlistItem[]): WishlistItem[] => {
    return items
      .map((item) => ({
        ...item,
        product: products.find((p) => p.id === item.product_id),
      }))
      .filter((item) => item.product !== undefined);
  };

  // --- WISHLIST ACTIONS ---
  const addToWishlist = async (productId: string) => {
    if (user) {
      try {
        const { data, error } = await supabase
          .from("wishlist")
          .insert({ user_id: user.id, product_id: productId })
          .select()
          .single();

        if (error) {
          if (error.code === "23505") {
            toast("Already in wishlist");
            return;
          }
          throw error;
        }
        setWishlist((prev) => [...prev, data]);
        toast.success("Added to wishlist");
      } catch (err: any) {
        console.error("Wishlist error:", err.message);
        toast.error("Could not add to wishlist");
      }
    } else {
      const localWish = JSON.parse(localStorage.getItem("wishlist") || "[]");
      if (localWish.some((w: any) => w.product_id === productId)) {
        toast("Already in wishlist");
        return;
      }
      const newItem = { product_id: productId };
      const updated = [...localWish, newItem];
      localStorage.setItem("wishlist", JSON.stringify(updated));
      setWishlist(updated);
      toast.success("Added to wishlist");
    }
  };

  const removeFromWishlist = async (productId: string) => {
    if (user) {
      try {
        const { error } = await supabase
          .from("wishlist")
          .delete()
          .eq("user_id", user.id)
          .eq("product_id", productId);

        if (error) throw error;
        setWishlist((prev) => prev.filter((w) => w.product_id !== productId));
        toast.success("Removed from wishlist");
      } catch (err: any) {
        console.error("Wishlist remove error:", err.message);
        toast.error("Could not remove from wishlist");
      }
    } else {
      const localWish = JSON.parse(localStorage.getItem("wishlist") || "[]");
      const updated = localWish.filter((w: any) => w.product_id !== productId);
      localStorage.setItem("wishlist", JSON.stringify(updated));
      setWishlist(updated);
      toast.success("Removed from wishlist");
    }
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some((w) => w.product_id === productId);
  };

  // --- CART ACTIONS ---
  const addToCart = async (
    productId: string,
    quantity: number,
    color: string,
    size: string,
  ) => {
    if (user) {
      try {
        // Check if item already exists in database cart
        const existing = cart.find(
          (c) =>
            c.product_id === productId && c.color === color && c.size === size,
        );

        if (existing) {
          const newQty = existing.quantity + quantity;
          const { data, error } = await supabase
            .from("cart")
            .update({ quantity: newQty })
            .eq("id", existing.id)
            .select()
            .single();

          if (error) throw error;
          setCart((prev) => prev.map((c) => (c.id === existing.id ? data : c)));
        } else {
          const { data, error } = await supabase
            .from("cart")
            .insert({
              user_id: user.id,
              product_id: productId,
              quantity,
              color,
              size,
            })
            .select()
            .single();

          if (error) throw error;
          setCart((prev) => [...prev, data]);
        }
        toast.success("Added to cart");
      } catch (err: any) {
        console.error("Cart add error:", err.message);
        toast.error("Could not add to cart");
      }
    } else {
      const localCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const existingIndex = localCart.findIndex(
        (c: any) =>
          c.product_id === productId && c.color === color && c.size === size,
      );

      let updated = [...localCart];
      if (existingIndex > -1) {
        updated[existingIndex].quantity += quantity;
      } else {
        updated.push({ product_id: productId, quantity, color, size });
      }
      localStorage.setItem("cart", JSON.stringify(updated));
      setCart(updated);
      toast.success("Added to cart");
    }
  };

  const removeFromCart = async (
    productId: string,
    color: string,
    size: string,
  ) => {
    if (user) {
      try {
        const item = cart.find(
          (c) =>
            c.product_id === productId && c.color === color && c.size === size,
        );
        if (!item) return;

        const { error } = await supabase
          .from("cart")
          .delete()
          .eq("id", item.id);

        if (error) throw error;
        setCart((prev) => prev.filter((c) => c.id !== item.id));
        toast.success("Removed from cart");
      } catch (err: any) {
        console.error("Cart delete error:", err.message);
        toast.error("Could not remove from cart");
      }
    } else {
      const localCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const updated = localCart.filter(
        (c: any) =>
          !(c.product_id === productId && c.color === color && c.size === size),
      );
      localStorage.setItem("cart", JSON.stringify(updated));
      setCart(updated);
      toast.success("Removed from cart");
    }
  };

  const updateCartQuantity = async (
    productId: string,
    quantity: number,
    color: string,
    size: string,
  ) => {
    if (quantity <= 0) {
      await removeFromCart(productId, color, size);
      return;
    }

    if (user) {
      try {
        const item = cart.find(
          (c) =>
            c.product_id === productId && c.color === color && c.size === size,
        );
        if (!item) return;

        const { data, error } = await supabase
          .from("cart")
          .update({ quantity })
          .eq("id", item.id)
          .select()
          .single();

        if (error) throw error;
        setCart((prev) => prev.map((c) => (c.id === item.id ? data : c)));
      } catch (err: any) {
        console.error("Cart update error:", err.message);
        toast.error("Could not update quantity");
      }
    } else {
      const localCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const index = localCart.findIndex(
        (c: any) =>
          c.product_id === productId && c.color === color && c.size === size,
      );
      if (index > -1) {
        let updated = [...localCart];
        updated[index].quantity = quantity;
        localStorage.setItem("cart", JSON.stringify(updated));
        setCart(updated);
      }
    }
  };

  const clearCart = async () => {
    if (user) {
      try {
        const { error } = await supabase
          .from("cart")
          .delete()
          .eq("user_id", user.id);

        if (error) throw error;
        setCart([]);
      } catch (err: any) {
        console.error("Cart clear error:", err.message);
      }
    } else {
      localStorage.removeItem("cart");
      setCart([]);
    }
  };

  // --- CHECKOUT ACTION ---
  const checkout = async (
    details: {
      fullName: string;
      email: string;
      phone: string;
      address: string;
      city: string;
      apartment?: string;
    },
    paymentMethod: string,
  ) => {
    const enriched = enrichCart(cart);
    if (enriched.length === 0) {
      throw new Error("the cart is empty");
    }

    const totalAmount = enriched.reduce(
      (sum, item) =>
        sum + (item.product ? item.product.price * item.quantity : 0),
      0,
    );

    try {
      // 1. Create Order
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user ? user.id : null,
          status: "pending",
          total_amount: totalAmount,
          payment_method: paymentMethod,
          full_name: details.fullName,
          email: details.email,
          phone: details.phone,
          address: details.address,
          city: details.city,
          apartment: details.apartment || null,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Create Order Items
      const orderItemsData = enriched.map((item) => ({
        order_id: order.id,
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.product ? item.product.price : 0,
        color: item.color,
        size: item.size,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItemsData);

      if (itemsError) throw itemsError;

      // 3. Clear cart
      await clearCart();
      toast.success("Order placed successfully!");
      return order;
    } catch (err: any) {
      console.error("Checkout error:", err.message);
      toast.error("Checkout failed. Please try again.");
      throw err;
    }
  };

  // --- REVIEWS & RATINGS ---
  const fetchReviews = async (productId: string): Promise<Review[]> => {
    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("product_id", productId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (err: any) {
      console.error("Error fetching reviews:", err.message);
      return [];
    }
  };

  const addReview = async (
    productId: string,
    rating: number,
    comment: string,
  ) => {
    if (!user) {
      toast.error("You must be logged in to leave a review");
      return;
    }

    try {
      // Get user's profile name
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();

      const fullName = profile?.full_name || "Anonymous";

      const { error } = await supabase.from("reviews").insert({
        user_id: user.id,
        full_name: fullName,
        product_id: productId,
        rating,
        comment,
      });

      if (error) {
        if (error.code === "23505") {
          toast.error("You have already reviewed this product");
          return;
        }
        throw error;
      }

      toast.success("Review submitted successfully!");
      // Re-fetch products to update cached rating & rating_count in UI
      await fetchProducts();
    } catch (err: any) {
      console.error("Add review error:", err.message);
      toast.error("Failed to submit review");
    }
  };

  // --- CONTACT MESSAGE ---
  const submitContactMessage = async (
    name: string,
    email: string,
    phone: string,
    message: string,
  ) => {
    try {
      const { error } = await supabase
        .from("contact_messages")
        .insert({ name, email, phone, message });

      if (error) throw error;
      toast.success("Message sent! We will get back to you soon.");
    } catch (err: any) {
      console.error("Contact submit error:", err.message);
      toast.error("Failed to send message. Please try again.");
    }
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        loading,
        cart: enrichCart(cart),
        wishlist: enrichWishlist(wishlist),
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        fetchProducts,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        checkout,
        fetchReviews,
        addReview,
        submitContactMessage,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
};
