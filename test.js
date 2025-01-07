// const fetches = async()=>{
//     //const items = [];

//     let polls = 0
//     let jobs = 0
//     for (let i = 0; i < 500; i++) {
//         setTimeout(async()=>{
//             for (let j = (i*1000)+1; j < ((i+1)*1000)+1; j++) {
//                 const itemResponse = await fetch(`https://hacker-news.firebaseio.com/v0/item/${j+41000000}.json`);
//                 const item = await itemResponse.json();
//                 if (item.type == "poll"){
//                     console.log(item)
//                     polls++
//                     console.log("poll number:",polls)

//                 }
//                 if (item.type == "job"){
//                     console.log(item)
//                     jobs++
//                     console.log("job number:",jobs)
//                   } 
//             }
//         })
//     }

// }
// fetches()