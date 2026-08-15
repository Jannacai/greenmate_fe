'use client';

/** @type {Promise<unknown> | null} */
let loginCartSyncPromise = null;

/**
 * Gắn promise sync giỏ sau login — CartSessionBootstrap / cart page join thay vì POST trùng.
 *
 * @param {Promise<unknown>} promise
 */
export function registerLoginCartSync(promise) {
  loginCartSyncPromise = promise;
  promise.finally(() => {
    if (loginCartSyncPromise === promise) {
      loginCartSyncPromise = null;
    }
  });
}

/** @returns {Promise<unknown> | null} */
export function getLoginCartSyncPromise() {
  return loginCartSyncPromise;
}
