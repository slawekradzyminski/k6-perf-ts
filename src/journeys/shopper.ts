import { addToCart, clearCart, getCart } from '../api/cart.ts';
import { getProduct, getProducts } from '../api/products.ts';
import { getMe, getUsers, login, type User } from '../api/users.ts';
import { randomItem, thinkTime } from '../util/random.ts';

const PRODUCTS_TO_BUY = 2;

/** Signs in, browses the catalogue and fills the cart */
export const shopperJourney = (user: User) => {
  const token = login(user);
  if (!token) return; // the failed login check already fails the run
  thinkTime();

  getMe(token, user.username);
  if (Math.random() < 0.5) getUsers(token);
  clearCart(token);
  thinkTime();

  for (let i = 0; i < PRODUCTS_TO_BUY; i++) {
    const product = randomItem(getProducts(token));
    if (!product) return;
    thinkTime();
    getProduct(product.id, token);
    thinkTime();
    addToCart(product.id, token);
  }

  thinkTime();
  getCart(token, PRODUCTS_TO_BUY);
};
