import { createContext, useContext, useEffect, useReducer } from "react";
import { useToast } from "./ToastContext";

const CartContext = createContext(null);

const CART_STORAGE_KEY = "cartItems";

const cartReducer = (state, action) => {
  switch (action.type) {
    case "ADD_TO_CART": {
      const existingItem = state.find((item) => item._id === action.payload._id);

      if (existingItem) {
        return state.map((item) =>
          item._id === action.payload._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...state, { ...action.payload, quantity: 1 }];
    }

    case "UPDATE_QUANTITY": {
      return state
        .map((item) =>
          item._id === action.payload._id
            ? {
                ...item,
                quantity: Math.max(1, Number(action.payload.quantity) || 1)
              }
            : item
        )
        .filter((item) => item.quantity > 0);
    }

    case "REMOVE_FROM_CART":
      return state.filter((item) => item._id !== action.payload);

    case "CLEAR_CART":
      return [];

    default:
      return state;
  }
};

export function CartProvider({ children }) {
  const { showToast } = useToast();
  const [cartItems, dispatch] = useReducer(cartReducer, [], () => {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product) => {
    dispatch({ type: "ADD_TO_CART", payload: product });
    showToast({
      title: `${product.name} added to cart`,
      message: "You can review quantities anytime from the cart page.",
      tone: "success"
    });
  };

  const updateQuantity = (_id, quantity) => {
    dispatch({ type: "UPDATE_QUANTITY", payload: { _id, quantity } });
  };

  const removeFromCart = (_id) => {
    const removedItem = cartItems.find((item) => item._id === _id);
    dispatch({ type: "REMOVE_FROM_CART", payload: _id });
    if (removedItem) {
      showToast({
        title: `${removedItem.name} removed`,
        message: "Your cart has been updated.",
        tone: "info"
      });
    }
  };

  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" });
  };

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, updateQuantity, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
