import { getData, getMaxId, ITEM } from "./fetch.js";
let newest, maxId;

async function main() {
    newest = await getMaxId();
    maxId= newest;
    await getData(30, newest)
    notify()
}


function reloadMore() {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight) {
       
        getData(30, maxId)
    }    
}


window.addEventListener('scroll', reloadMore);


async function notify() {
    setInterval(async () =>  {
        const max = await getMaxId();
        if (max != newest) {
            const resp = await fetch(`${ITEM}${max}.json`)
            const item = await resp.json()
            if (item.type !== 'comment') {
                alert('there is a new news\n refresh if you want to check it')
                newest= max;
            }

        }
    }, 5000)
}
main()
