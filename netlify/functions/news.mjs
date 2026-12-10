import {getNews} from "../../worker/index.js";

export default async function news() {
  const data = await getNews();
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
