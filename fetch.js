const MAX_ID_URL = 'https://hacker-news.firebaseio.com/v0/maxitem.json'
export const ITEM = 'https://hacker-news.firebaseio.com/v0/item/'
import { getInnerHtml } from "./display.js";

// gets the post from the api and display it
export async function getData(postsCount, maxId) {
    const container = document.getElementById('container');
    let items = 0;

    while (items < postsCount) {
        const promises = [];

        // Fetch up to 30 items
        for (let i = 0; i < 30 && items < postsCount; i++) {
            const itemId = maxId - i;
            promises.push(fetch(`${ITEM}${itemId}.json`));
        }
        try {
            const responses = await Promise.all(promises);
            const itemsData = await Promise.all(responses.map(resp => resp.json()));

            for (const item of itemsData) {
                if (item && !(item.dead || item.deleted || item.type === 'comment')) {
                    items++;
                    getInnerHtml(item, container);
                }
            }
        } catch (err) {
            console.log('There has been a problem with your fetch operation:', err);
        }

        maxId -= 30;
    }
}


export async function getMaxId() {
    try {
        const response = await fetch(MAX_ID_URL);
        const maxId = await response.json(); 
        return maxId; 
    } catch (error) {
        console.error('There has been a problem with your fetch operation:', error);
        return null; 
    }
}