
import * as streamingAvailability from 'streaming-availability';
import express from 'express'
import cors from 'cors';
import dotenv from 'dotenv';
const app = express()
const port = 3000

dotenv.config();

// Enable CORS for all routes
app.use(cors());

const RAPID_API_KEY = process.env.RAPID_API_KEY;
app.get('/', (req, res) => {
  res.send('Querying API...')
  fetchData();
})

app.post('/search', express.json(), async (req, res) => {
  const { country, catalogs, genres, showType, runtime, orderBy, title } = req.body;
  const client = new streamingAvailability.Client(new streamingAvailability.Configuration({
    apiKey: RAPID_API_KEY
  }));
  try {
    let searchData = {
      country,
      catalogs,
      showType: showType === "movie" ? streamingAvailability.ShowType.Movie : streamingAvailability.ShowType.TV,
      genres,
      orderBy,
      title
    }
    let list = await client.showsApi.searchShowsByFilters(searchData);
    let response = [];
    console.log(list.shows[0]);
    list.shows.forEach(result => {
      
      if (result.runtime <= parseInt(runtime)) {
        response.push({
          title: result.title,
          runtime: result.runtime,
          streamingOptions: result.streamingOptions,
          image: result.imageSet.verticalPoster.w240
        });
      }
    });
    res.json(response);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "An error occurred while searching for shows." });
  }
});

const client = new streamingAvailability.Client(new streamingAvailability.Configuration({
  apiKey: RAPID_API_KEY
}));





async function fetchData() {
  let searchData = {
        country: "gb",
        catalogs: ["disney", "netflix"],
        genres: ["action"],
        showType: streamingAvailability.ShowType.Movie,
        orderBy: "popularity_1year",
        cursor: "14625924:2368"
      }

  let response = await client.showsApi.searchShowsByFilters(searchData);
  // console.log(response);
  // response.shows.forEach(result => {    if (result.runtime < 100) console.log(`${result.title} - ${result.runtime} minutes`);
  // })

  let shows = [];
  while (shows.length < 10) {
    response.shows.forEach(result => {
     
      // if (result.runtime < 125 && shows.length < 10) 
      shows.push(`${result.title} - ${result.runtime} minutes - ${result.streamingOptions.gb.map(option => option.service.name).join(', ')}`);
    });
    // if (response.hasMore) {
    //   console.log('Fetching more results...');
    //   searchData.cursor = response.nextCursor;
    //   //console.log(searchData)
    //   response = await client.showsApi.searchShowsByFilters(searchData);
    //   //console.log(response);
    // }else {
    //   break;
    // }
  }
  console.table(shows);
}



app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

