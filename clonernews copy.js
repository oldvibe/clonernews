import { throttle } from "./throttle.js";

const url = (id) => `https://hacker-news.firebaseio.com/v0/item/${id}.json`;

let start = 1;
let isloading

const fetchItems = async () => {
  if (isloading) return
  isloading = true
  let data = [];

  // Create an array of fetch promises
  const promises = [];
  for (let i = start; i < start + 30; i++) {
    promises.push(
      fetch(url(i))
        .then((result) => result.json())
        .then((contents) => {
          if (contents.type !== "comment") {
            return contents;
          }
        })
        .catch((error) => console.error(`Failed to fetch item ${i}:`, error))
    );
  }

  const results = await Promise.all(promises);

  // Filter out undefined results (caused by comments or errors)
  data = results.filter((item) => item !== undefined);
  // if (data.length) {

  // }
  console.log(data);

  document.body.innerHTML +=
    JSON.stringify(data) +
    "##### ######## ########### ####### ######## ########### ####### ###### ######### ##### ######## ########### ####### ######## ########### ####### ###### ########## ##### ######## ########### ####### ######## ########### ####### ###### ########## v ##### ######## ########### ####### ######## ########### ####### ###### ###########";
  start += 30;
  isloading = false
  console.log(start);
};

export const Fetch = async () => {
  window.addEventListener(
    "scroll",
    throttle(() => {
      const scrollPosition = innerHeight + scrollY;
      const pageHeight = document.documentElement.scrollHeight;
      if (scrollPosition >= pageHeight - 1000) {
        fetchItems();
      }
    }, 100)
  );

  await fetchItems();
};

