const ITEM = 'https://hacker-news.firebaseio.com/v0/item/'

//get the item info in the html post
export function getInnerHtml(item, container) {
    const post = document.createElement('div');
    post.classList.add('post')
    post.innerHTML = `
    <span class="type">${item.type}</span>
    <a href=${item.url ?item.url: "#"}  target="_blank"><h5 class="title">${item.title || ""}</h5></a>
    <span class="by">${item.by || 'unknown'}</span>
    <span class="date">${formatTime(item.time)}</span>
    <button type="button" class="comment">${item.kids ? item.kids.length+'comment' : "no comments yet"}</button type="button">
    `;
    const commentsDiv = post.querySelector('.comment');
    if (item.kids && item.kids.length > 0) {
        let displayed = false
        commentsDiv.addEventListener('click', async () => {
            if (displayed) return;
            displayed= true
            await displayComments(item.kids, commentsDiv);
        });
    }
    container.appendChild(post)
}

//display the comments  
export async function displayComments(kids, commentsDiv) {
    const promises = kids.map(async (kidId) => {
        try {
            const resp = await fetch(`${ITEM}${kidId}.json`);
            const commentData = await resp.json();
            if (commentData.deleted) return null; 
            return commentData; 
        } catch (err) {
            console.log('Error fetching comment:', err);
            return null; 
        }
    });

    // Wait for all promises to resolve
    const commentsData = await Promise.all(promises);

    // Filter out null values and append valid comments
    commentsData.forEach(commentData => {
        if (commentData) {
            const commentDiv = document.createElement('div');
            commentDiv.className = 'comments';
            commentDiv.innerHTML = `
                <span>${commentData.by}</span>
                <p>${commentData.text}</p>
                <span>${formatTime(commentData.time)}</span>
            `;
            commentsDiv.appendChild(commentDiv);
        }else{
            const commentDiv = document.createElement('div');
            commentDiv.className = 'comments';
            commentDiv.innerHTML = `
                <div class="deleted">this comment was deleted</div>
            `;
            commentsDiv.appendChild(commentDiv);
        }
    });
}

function formatTime(time) {
    const itemTime = new Date(time * 1000);
    const currentTime = new Date();
    const timeDiff = currentTime - itemTime;
    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(timeDiff / (1000 * 60 * 60));
    const minutes = Math.floor(timeDiff / (1000 * 60));
    const seconds = Math.floor(timeDiff / 1000);
    if (days > 0) {
        return `${days} days`;
    } else if (hours > 0) {
        return `${hours} hours`;
    } else if (minutes > 0) {
        return `${minutes} minutes`;
    } else {
        return `${seconds} seconds`;
    }
}