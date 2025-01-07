const MAX_ID_URL = 'https://hacker-news.firebaseio.com/v0/maxitem.json'
const ITEM = 'https://hacker-news.firebaseio.com/v0/item/'
async function getMaxId() {
    try {
        const response = await fetch(MAX_ID_URL);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const maxId = await response.json(); 
        return maxId; 
    } catch (error) {
        console.error('There has been a problem with your fetch operation:', error);
        return null; 
    }
}

async function getData(maxId, isComment) {
    const items = [];
    for (i = 0; items.length < 30; i++) {
        try {
            const itemId = maxId - i ;
            console.log(`${ITEM}${itemId}.json`)
            const resp = await fetch(`${ITEM}${itemId}.json`);
            if (!resp.ok) {
                throw new Error('Network response was not ok');
            }
            const item = await resp.json();
            if (item.type === 'comment') {
                if (isComment) items.push(item)
            }else {
                if (!isComment) items.push(item)
            }
        } catch (err) {
            console.log('There has been a problem with your fetch operation:im here', err)
            return null
        }
    }
    return items
} 

async function main() {
    const max = await getMaxId();
    const items = await getData(max, false)
    console.log(items)
}
main()