import { routes } from "@/views/routes";

const { params, metadata, Page } = routes("fr");

export const dynamicParams = false;
export const generateStaticParams = params;
export const generateMetadata = metadata;
export default Page;
