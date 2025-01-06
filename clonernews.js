import { throttle } from "./throttle.js";

const url = (id) => `https://hacker-news.firebaseio.com/v0/item/${id}.json`;

let isloading;
let maxitem;
let start;
let content = 50

const fetchItems = async () => {
  if (isloading) return;
  isloading = true;
  let data = [];

  // Create an array of fetch promises
  const promises = [];
  for (let i = start; i > start - content; i--) {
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
  start -= content;
  isloading = false;
  if (document.documentElement.scrollHeight == document.documentElement.clientHeight) {
    fetchItems()
  }
  
};

const getMaxItem = async () => {
  let responce = await fetch("https://hacker-news.firebaseio.com/v0/maxitem.json?print=pretty")
  let max = await responce.json()
  if (max != maxitem && maxitem != undefined) {
    alert("new post got added!!! refresh to see it *_- ")
  }
  maxitem = max
}

export const Fetch = async () => {
  await getMaxItem()
  start = maxitem
  setInterval(getMaxItem, 5000);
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
