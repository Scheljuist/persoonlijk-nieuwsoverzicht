import {summaryResponse} from "../../worker/index.js";

export default async function summary(request) {
  return summaryResponse(request, process.env.GEMINI_API_KEY || "");
}
