import { renderToString } from "react-dom/server";
import App from "./App.tsx";
import { BUSINESS_INFO } from "./data";
export { PAGES } from "./seo";
export { BUSINESS_INFO };

export const render = (page: string) => renderToString(<App initialPage={page} />);
