import { createContext, useContext, useMemo, useCallback, useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import {
  GET_CART,
  ADD_TO_CART,
  UPDATE_CART_ITEM,
  REMOVE_CART_ITEM,
  CLEAR_CART,
} from '../lib/graphql/queries';
import { useAuth } from './AuthContext';
import { PRODUCTS_CATALOG } from '../data/productsCatalog';
import { trackAddToCart } from '../utils/analytics';
import { toast } from 'sonner';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'fj_guest_cart';

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();

  // Local state for guest items
  const [guestItems, setGuestItems] = useState(() => {
    try {
      const stored = localStorage.getItem(GUEST_CART_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const {
    data,
    loading: serverLoading,
    refetch: refetchCart,
  } = useQuery(GET_CART, {
    skip: !isAuthenticated,
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
  });

  const [addToCartMutation, { loading: adding }] = useMutation(ADD_TO_CART, {
    refetchQueries: [{ query: GET_CART }],
  });

  const [updateCartItemMutation, { loading: updating }] = useMutation(
    UPDATE_CART_ITEM,
    {
      refetchQueries: [{ query: GET_CART }],
    },
  );

  const [removeCartItemMutation, { loading: removing }] = useMutation(
    REMOVE_CART_ITEM,
    {
      refetchQueries: [{ query: GET_CART }],
    },
  );

  const [clearCartMutation, { loading: clearing }] = useMutation(CLEAR_CART, {
    refetchQueries: [{ query: GET_CART }],
  });

  // When user logs in, sync any items added during guest session into server cart
  useEffect(() => {
    if (isAuthenticated && guestItems.length > 0) {
      const syncGuestCart = async () => {
        try {
          for (const item of guestItems) {
            await addToCartMutation({
              variables: {
                input: {
                  productId: parseInt(item.product?.id || item.productId, 10),
                  quantity: Math.min(20, parseInt(item.quantity, 10)),
                },
              },
            });
          }
          localStorage.removeItem(GUEST_CART_KEY);
          setGuestItems([]);
          refetchCart();
          toast.success('Your guest cart items have been synced to your account!');
        } catch {
          // If sync fails gracefully fallback
        }
      };
      syncGuestCart();
    }
  }, [isAuthenticated, guestItems, addToCartMutation, refetchCart]);

  // Persist guestItems to localStorage
  const saveGuestItems = (items) => {
    setGuestItems(items);
    try {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    } catch {
      // Ignore localStorage errors
    }
  };

  // Determine items and totals
  const serverCart = data?.cart || null;
  const serverItems = serverCart?.items || [];

  const items = isAuthenticated ? serverItems : guestItems;
  const cartCount = isAuthenticated
    ? (serverCart?.totalItems ?? serverItems.reduce((sum, item) => sum + item.quantity, 0))
    : guestItems.reduce((sum, item) => sum + item.quantity, 0);

  const totalAmount = isAuthenticated
    ? (serverCart?.totalAmount ?? serverItems.reduce((sum, item) => sum + (item.subtotal || item.price * item.quantity), 0))
    : guestItems.reduce((sum, item) => sum + item.subtotal, 0);

  const addToCart = useCallback(
    async (productId, quantity = 1, productData = null) => {
      const pId = parseInt(productId, 10);
      const requestedQty = parseInt(quantity, 10);
      const safeQty = Math.min(20, Math.max(1, isNaN(requestedQty) ? 1 : requestedQty));

      if (isAuthenticated) {
        // Authenticated user path
        try {
          const currentItem = serverItems.find(
            (it) => parseInt(it.product?.id || it.productId, 10) === pId
          );
          if (currentItem && currentItem.quantity + safeQty > 20) {
            toast.info(`Maximum 20 items allowed. You currently have ${currentItem.quantity} in your cart.`);
            return false;
          }

          const { data: res } = await addToCartMutation({
            variables: {
              input: {
                productId: pId,
                quantity: safeQty,
              },
            },
          });
          trackAddToCart(
            productData || PRODUCTS_CATALOG.find((p) => p.id === pId) || { id: pId },
            safeQty,
          );
          toast.success('Added to cart!');
          return res?.addToCart;
        } catch (err) {
          toast.error(err?.message || 'Failed to add item to cart');
          return false;
        }
      } else {
        // Guest user path (no restrictions, stored locally)
        const foundProduct =
          productData ||
          PRODUCTS_CATALOG.find((p) => p.id === pId) || {
            id: pId,
            name: `Fruit Item #${pId}`,
            price: 199,
            salePrice: 169,
            category: 'Fresh Picks',
            imageUrl: '/images/products/orange_juice.webp',
            inStock: true,
          };

        const effectivePrice = foundProduct.salePrice ?? foundProduct.price;

        const currentGuest = [...guestItems];
        const existingIdx = currentGuest.findIndex(
          (item) => parseInt(item.product?.id, 10) === pId
        );

        if (existingIdx >= 0) {
          const currentQty = currentGuest[existingIdx].quantity;
          if (currentQty >= 20) {
            toast.info('Maximum limit of 20 items already in cart for this product');
            return false;
          }
          const newQty = Math.min(20, currentQty + safeQty);
          currentGuest[existingIdx] = {
            ...currentGuest[existingIdx],
            quantity: newQty,
            subtotal: Number((newQty * effectivePrice).toFixed(2)),
          };
          saveGuestItems(currentGuest);
          trackAddToCart(foundProduct, safeQty);
          toast.success('Cart updated!');
          return true;
        } else {
          const newItem = {
            id: `guest-${pId}-${Date.now()}`,
            productId: pId,
            quantity: safeQty,
            price: effectivePrice,
            subtotal: Number((safeQty * effectivePrice).toFixed(2)),
            product: {
              id: pId,
              name: foundProduct.name,
              price: foundProduct.price,
              salePrice: foundProduct.salePrice,
              category: foundProduct.category,
              imageUrl: foundProduct.imageUrl || foundProduct.image,
              inStock: foundProduct.inStock ?? true,
            },
          };
          saveGuestItems([...currentGuest, newItem]);
          trackAddToCart(foundProduct, safeQty);
          toast.success('Added to cart!');
          return true;
        }
      }
    },
    [isAuthenticated, serverItems, guestItems, addToCartMutation],
  );

  const updateQuantity = useCallback(
    async (cartItemId, quantity) => {
      const safeQty = Math.min(20, Math.max(1, parseInt(quantity, 10)));

      if (isAuthenticated) {
        try {
          const { data: res } = await updateCartItemMutation({
            variables: {
              input: {
                cartItemId,
                quantity: safeQty,
              },
            },
          });
          return res?.updateCartItem;
        } catch (err) {
          toast.error(err?.message || 'Failed to update item quantity');
          return false;
        }
      } else {
        const updated = guestItems.map((item) => {
          if (item.id === cartItemId) {
            const price = item.price || item.product?.salePrice || item.product?.price || 0;
            return {
              ...item,
              quantity: safeQty,
              subtotal: Number((safeQty * price).toFixed(2)),
            };
          }
          return item;
        });
        saveGuestItems(updated);
        return true;
      }
    },
    [isAuthenticated, guestItems, updateCartItemMutation],
  );

  const removeFromCart = useCallback(
    async (cartItemId) => {
      if (isAuthenticated) {
        try {
          const { data: res } = await removeCartItemMutation({
            variables: { cartItemId },
          });
          toast.success('Item removed from cart');
          return res?.removeCartItem;
        } catch (err) {
          toast.error(err?.message || 'Failed to remove item');
          return false;
        }
      } else {
        const filtered = guestItems.filter((item) => item.id !== cartItemId);
        saveGuestItems(filtered);
        toast.success('Item removed from cart');
        return true;
      }
    },
    [isAuthenticated, guestItems, removeCartItemMutation],
  );

  const clearCart = useCallback(async () => {
    if (isAuthenticated) {
      try {
        await clearCartMutation();
        toast.success('Cart cleared');
        return true;
      } catch (err) {
        toast.error(err?.message || 'Failed to clear cart');
        return false;
      }
    } else {
      saveGuestItems([]);
      toast.success('Cart cleared');
      return true;
    }
  }, [isAuthenticated, clearCartMutation]);

  const value = useMemo(
    () => ({
      cart: isAuthenticated ? serverCart : { items: guestItems, totalItems: cartCount, totalAmount },
      items,
      cartCount,
      totalAmount,
      loading: serverLoading || adding || updating || removing || clearing,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      refetchCart,
    }),
    [
      isAuthenticated,
      serverCart,
      guestItems,
      items,
      cartCount,
      totalAmount,
      serverLoading,
      adding,
      updating,
      removing,
      clearing,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      refetchCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export default CartContext;
