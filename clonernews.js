const API = 'https://hacker-news.firebaseio.com/v0/'
const id = 2

fetch(`${API}item/${id}.json?print=pretty`).then(response => {
    if(!response.ok) {
        throw new Error('Network response was not ok');
    }
    return response.json();
}).then(news => {
    console.log(news);
})

.catch(error => console.error('There was a problem with the fetch operation:', error));


// fetch(`${API}item/${id}.json?print=pretty`)
