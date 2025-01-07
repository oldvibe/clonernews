/**
 *
 * @param {Function} func
 * @param {int} wait
 */
export const throttle = (func, wait = 0) => {
  let skip = true;
  let timeout;
  return (...args) => {
    if (skip && timeout == undefined) {
      func(...args);
      skip = false;
      setTimeout(() => (skip = true), wait);
    } else {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        func(...args);
        timeout = undefined;
      }, wait);
    }
  };
};
