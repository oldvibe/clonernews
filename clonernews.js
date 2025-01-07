import { addElements } from "./addElements.js";
import { throttle } from "./throttle.js";

let isLoading = false;
let start;
let maxitem;

const url = (id) => `https://hacker-news.firebaseio.com/v0/item/${id}.json`;

const fetchItems = async () => {
  if (isLoading) return; // Prevent overlapping calls
  isLoading = true;
  // Create an array of fetch promises
  let needs = 10;
  while (needs > 0) {
    const promises = [];
    const needsOrigin = needs;
    for (let i = start; i > start - needs; i--) {
      promises.push(
        fetch(url(i))
          .then((result) => result.json())
          .then((contents) => {
            if (
              contents.type !== "comment" &&
              contents.deleted !== true &&
              contents.type !== "pollopt"
            ) {
              needs--;
              // addElements(contents);
              return contents;
            }
          })
          .catch((error) => console.error(`Failed to fetch item ${i}:`, error))
      );
    }
    let res = await Promise.all(promises);
    res.forEach((element) => {
      if (element != undefined) {
        addElements(element);
      }
    });
    start -= needsOrigin;
  }

  isLoading = false;
  if (
    !(
      document.documentElement.scrollHeight >
      document.documentElement.clientHeight
    )
  ) {
    fetchItems();
  }
};

const getMaxItem = async () => {
  try {
    const res = await fetch(
      "https://hacker-news.firebaseio.com/v0/maxitem.json"
    );
    const data = await res.json();
    if (maxitem !== undefined && maxitem !== data) {
      console.log("new post/posts got added!!! refresh to see it ^_* ");
      updateAlert();
    }
    maxitem = data;
  } catch (error) {
    console.log("opps error ^_* => ", error);
  }
};

const updateAlert = () => {
  const alertMsg = document.createElement("div");
  alertMsg.innerHTML = "new post/posts got added!!! refresh to see it ^_^";
  alertMsg.className = "alert";
  document.body.append(alertMsg);
  setTimeout(() => {
    alertMsg.remove();
  }, 8000);
};

const run = async () => {
  await getMaxItem();
  start = maxitem;
  // start = 994106;
  setInterval(getMaxItem, 5000);
  await fetchItems();
  console.log(start);
  document.addEventListener(
    "scroll",
    throttle(() => {
      let scrollPosition = innerHeight + scrollY;
      let end = document.documentElement.scrollHeight - 1000;
      if (scrollPosition > end) {
        fetchItems();
      }
    }, 500)
  );
};

run();
