/** Số mutation giỏ đang chạy (cart page) — tránh session-clear / sync ghi đè UI. */
let activeCartMutations = 0;

export function beginCartMutation() {
  activeCartMutations += 1;
}

export function endCartMutation() {
  activeCartMutations = Math.max(0, activeCartMutations - 1);
}

/** @returns {boolean} */
export function isCartMutationActive() {
  return activeCartMutations > 0;
}
