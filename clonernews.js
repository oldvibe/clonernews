import { throttle } from "./throttle.js";

let isLoading = false;
let start;
let maxitem;

const url = (id) => `https://hacker-news.firebaseio.com/v0/item/${id}.json`;

// Function to fetch kids (comments or responses) or poll options
const getKidsOrPollOptions = async (ids) => {
  ids.sort((a, b) => a - b);
  let promises = [];
  ids.forEach((id) => {
    promises.push(
      fetch(
        `https://hacker-news.firebaseio.com/v0/item/${id}.json?print=pretty`
      )
        .then((response) => response.json())
        .then((data) => {
          // Check if item is deleted or dead
          if (
            (data.deleted == undefined || data.deleted == false) &&
            (data.dead == undefined || data.dead == false)
          ) {
            return data;
          }
        })
        .catch((error) => console.error("Error fetching item:", error))
    );
  });
  const validItems = await Promise.all(promises);

  console.log(validItems);
  // Filter out invalid (dead or deleted) items
  return validItems.filter((item) => item !== undefined);
};

// Main function to add elements (stories, jobs, polls)
const addElements = (element) => {
  let div = document.createElement("fieldset");
  div.id = element.id || "no-id";
  //div.className = element.type || "no-type";

  // Title
  let title = document.createElement("h1");
  title.innerHTML = element.title || "No Title";
  div.append(title);

  // Type
  if (element.type) {
    let type = document.createElement("p");
    type.className = "type";
    type.textContent = `Type: ${element.type}`;
    div.append(type);
  }

  // Author
  if (element.by) {
    let author = document.createElement("p");
    author.className = "author";
    author.textContent = `By: ${element.by}`;
    div.append(author);
  }

  // Text or Description
  if (element.text) {
    let text = document.createElement("p");
    text.innerHTML = element.text;
    div.append(text);
  }

  // URL (if applicable)
  if (element.url) {
    let link = document.createElement("a");
    link.href = element.url;
    link.target = "_blank";
    link.textContent = "Read more";
    div.append(link);
  }

  // Score
  if (element.score) {
    let score = document.createElement("p");
    score.className = "score";
    score.textContent = `Score: ${element.score}`;
    div.append(score);
  }

  // Time
  if (element.time) {
    let time = document.createElement("p");
    time.className = "time";
    let date = new Date(element.time * 1000);
    time.textContent = `Posted on: ${date.toLocaleString()}`;
    div.append(time);
  }

  // Dead Post
  if (element.dead) {
    let dead = document.createElement("div");
    dead.className = "dead";
    div.style.position = "relative";
    div.append(dead);
  }

  // Poll Options (for polls)
  if (
    (element.parts && element.parts.length > 0) ||
    (element.kids && element.kids.length > 0)
  ) {
    let boll = !!element.parts;
    const ele = element.parts || element.kids;
    let pollList = document.createElement(`${boll ? "ul" : "div"}`);
    pollList.className = boll ? "poll-options" : "kids-section";
    pollList.style.display = "none";

    // Add a loading message initially
    let loadingMessage = document.createElement("p");
    loadingMessage.className = "loading-message";
    loadingMessage.textContent = boll
      ? "Loading poll options..."
      : "Loading comments/responses...";
    pollList.append(loadingMessage);

    // Button to toggle visibility of poll options
    let toggleButton = document.createElement("button");
    toggleButton.textContent = `Show ${
      boll ? "Poll Options" : "Comments/Responses"
    }`;
    toggleButton.className = `toggle-${boll ? "poll-options" : "kids"}`;
    toggleButton.style.display = "block";

    toggleButton.onclick = async () => {
      // Show loading message while fetching the options
      if (pollList.style.display === "none") {
        pollList.style.display = "block";
        // Fetch and display poll options
        try {
          let pollOptions = await getKidsOrPollOptions(ele);
          pollList.innerHTML = ""; // Clear the loading message
          if (pollOptions.length === 0) {
            pollList.innerHTML = `<p>No ${
              boll ? "poll options" : "comments"
            } available.</p>`;
          } else {
            pollOptions.forEach((option) => {
              let optionItem = document.createElement(`${boll ? "li" : "p"}`);
              optionItem.innerHTML = `${
                boll ? "Option" : "<strong>Comment</strong>"
              }: ${
                boll
                  ? "<strong>SCORE :" + option.score + " </strong> || TEXT"
                  : ""
              } ${option.text}`;
              optionItem.className = `${boll ? "" : "kid-comment"}`;
              pollList.append(optionItem);
            });
          }
        } catch (error) {
          console.error("Error fetching poll options:", error);
          pollList.innerHTML = "<p>Error loading poll options.</p>";
        }
        toggleButton.textContent = `Hide ${
          boll ? "Poll Options" : "Comments/Responses"
        }`;
      } else {
        pollList.style.display = "none";
        toggleButton.textContent = `Show ${
          boll ? "Poll Options" : "Comments/Responses"
        }`;
      }
    };

    div.append(toggleButton, pollList);
  }
  document.body.append(div);
};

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
              addElements(contents);
            }
          })
          .catch((error) => console.error(`Failed to fetch item ${i}:`, error))
      );
    }
    await Promise.all(promises);
    console.log("here");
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
  const res = await fetch("https://hacker-news.firebaseio.com/v0/maxitem.json");
  const data = await res.json();
  if (maxitem !== undefined && maxitem !== data) {
    console.log("new post/posts got added!!! refresh to see it ^_^");
    updateAlert();
  }
  maxitem = data;
};

const updateAlert = () => {
  const alertMsg = document.createElement("div");
  alertMsg.innerHTML = "new post/posts got added!!! refresh to see it ^_^";
  alertMsg.className = "alert";
  document.body.append(alertMsg);
  setTimeout(() => {
    alertMsg.remove();
  }, 5000);
};

const run = async () => {
  // await getMaxItem();
  // start = maxitem;
  start = 126809;
  // setInterval(getMaxItem, 5000);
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
